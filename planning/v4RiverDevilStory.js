// Fictional story scene requirements, not an implemented animation or hunt.
// Names and IDs stay fixed once integrated; all effects need real scene proof.
export const riverDevilStory={
  id:"brazil.river-devil-story",
  regionId:"brazil",
  introContractId:"brazil.river-interruption",
  introClueId:"brazil.river-interruption.clue",
  actorId:"brazil.named-river-devil",
  huntId:"brazil.river-devil",
  clues:["brazil.river-wake.clue","brazil.river-trace.clue","brazil.devil-clue.clue"],
  presentation:{
    title:"Two along the river",
    preview:"A routine brocket deer assignment. Lia has marked two animals in the flooded grove.",
    start:"Lia: Two deer crossed that grove earlier. Check both before we begin.",
    interruption:"Lia: Hold on. The water moved. What the hell was that?",
    reveal:"A named anaconda takes one deer into the river. The scene finishes with the snake disappearing into cover. Do not create a player deer harvest or kill the named actor.",
    after:"Lia: Forget the deer for now. We need to know what lives in that channel. I'll mark the wake on the map.",
    investigation:"Three authored pieces of river evidence become available during the later campaign chapters.",
    final:"The dedicated River Devil encounter is available only after all eight final-chapter contracts, earlier trophy gates, and the completed story investigation."
  },
  rules:{
    openingApparentTargetCount:2,actualObjective:"authenticated-scene-evidence",
    preserveUnspentResources:true,noFailurePenalty:true,protectedIntro:true,
    suppressNamedActorDamageAndHarvest:true,oneTimeIntroduction:true,
    cancelBeforeCommitMayRetry:true,
    settlement:"atomic canonical contract receipt and narrative journal",
    ordinaryHarvestReceipts:"only actual separately verified ordinary harvests"
  }
};
