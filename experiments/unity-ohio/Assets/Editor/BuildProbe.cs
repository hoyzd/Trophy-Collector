using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
namespace TrophyCollector.Probe.Editor {
    public static class BuildProbe {
        const string Folder="Assets/Generated";
        const string ScenePath=Folder+"/OhioProbe.unity";
        [MenuItem("Trophy Collector/Create Technical Probe")]
        public static void CreateScene() {
            Directory.CreateDirectory(Folder);
            AssetDatabase.Refresh();
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
            var data=new TerrainData {heightmapResolution=129,size=new Vector3(256,24,256)};
            var h=new float[129,129];
            for(int z=0;z<129;z++) for(int x=0;x<129;x++) {
                float u=x/128f,v=z/128f;
                h[z,x]=.12f+.40f*Mathf.PerlinNoise(u*3.4f+8,v*3.4f+5)+.12f*Mathf.PerlinNoise(u*11+4,v*11+3);
            }
            data.SetHeights(0,0,h);
            AssetDatabase.CreateAsset(data,AssetDatabase.GenerateUniqueAssetPath(Folder+"/Terrain.asset"));
            var tex=new Texture2D(64,64,TextureFormat.RGBA32,false);
            for(int y=0;y<64;y++)for(int x=0;x<64;x++){
                float t=Mathf.PerlinNoise(x*.31f,y*.31f);
                tex.SetPixel(x,y,Color.Lerp(new Color(.19f,.25f,.12f),new Color(.38f,.42f,.22f),t));
            }
            tex.Apply();
            AssetDatabase.CreateAsset(tex,AssetDatabase.GenerateUniqueAssetPath(Folder+"/Ground.asset"));
            var layer=new TerrainLayer {diffuseTexture=tex,tileSize=new Vector2(5,5)};
            AssetDatabase.CreateAsset(layer,AssetDatabase.GenerateUniqueAssetPath(Folder+"/GroundLayer.terrainlayer"));
            data.terrainLayers=new[]{layer};
            var terrain=Terrain.CreateTerrainGameObject(data).GetComponent<Terrain>();
            terrain.name="256 metre technical terrain";
            terrain.heightmapPixelError=8;
            var sun=new GameObject("Sun").AddComponent<Light>();
            sun.type=LightType.Directional;sun.intensity=1.1f;sun.shadows=LightShadows.Hard;
            sun.transform.rotation=Quaternion.Euler(45,-35,0);
            RenderSettings.ambientMode=AmbientMode.Flat;RenderSettings.ambientLight=new Color(.6f,.66f,.72f);
            RenderSettings.fog=true;RenderSettings.fogMode=FogMode.Linear;
            RenderSettings.fogColor=new Color(.65f,.75f,.8f);RenderSettings.fogStartDistance=65;RenderSettings.fogEndDistance=190;
            var player=new GameObject("Free-roam player");
            player.transform.position=new Vector3(128,terrain.SampleHeight(new Vector3(128,0,128))+.12f,128);
            var motor=player.AddComponent<CharacterController>();
            motor.height=1.8f;motor.center=new Vector3(0,.9f,0);motor.radius=.30f;motor.stepOffset=.3f;
            var camera=new GameObject("First person camera").AddComponent<Camera>();
            camera.transform.SetParent(player.transform,false);camera.transform.localPosition=new Vector3(0,1.65f,0);
            camera.clearFlags=CameraClearFlags.SolidColor;camera.backgroundColor=RenderSettings.fogColor;
            camera.fieldOfView=65;camera.nearClipPlane=.05f;camera.farClipPlane=200;camera.tag="MainCamera";
            camera.gameObject.AddComponent<AudioListener>();
            player.AddComponent<Explorer>().view=camera;
            EditorSceneManager.SaveScene(scene,ScenePath);
            EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(ScenePath,true)};
            PlayerSettings.companyName="Trophy Collector";
            PlayerSettings.productName="Ohio Unity technical probe";
            PlayerSettings.defaultInterfaceOrientation=UIOrientation.LandscapeLeft;
            QualitySettings.shadowDistance=50;
            AssetDatabase.SaveAssets();
            Debug.Log("PROBE_SCENE_CREATED: "+ScenePath);
        }
        public static void BuildWeb() {
            try {
                CreateScene();
                PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Disabled;
                string[] args=Environment.GetCommandLineArgs();
                int ix=Array.IndexOf(args,"-customBuildPath");
                string output=ix>=0 && ix+1<args.Length?args[ix+1]:Path.GetFullPath("Build/WebGL");
                Directory.CreateDirectory(output);
                var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions {
                    scenes=new[]{ScenePath},locationPathName=output,target=BuildTarget.WebGL,options=BuildOptions.None
                });
                if(report.summary.result!=BuildResult.Succeeded)
                    throw new Exception("Unity build failed: "+report.summary.result);
                Debug.Log("PROBE_BUILD_SUCCESS: "+report.summary.totalSize);
            } catch(Exception ex) {Debug.LogException(ex);EditorApplication.Exit(1);}
        }
    }
}