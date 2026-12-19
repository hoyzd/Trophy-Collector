"""Local lab only. Check side-by-side reference, current rigs and save isolation."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':820,'height':420},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:(print(e.stack),errors.append(str(e))))
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'dev/?species=Mule&seed=oak&angle=Side&debug=Joints')
    page.wait_for_selector('output[data-revision=mule-1]')
    page.evaluate("localStorage.setItem('trophy.v2','sentinel')")
    with page.expect_popup() as popup:
        page.tap('#reference')
    reference=popup.value
    reference.wait_for_selector('output[data-revision=buck-1]')
    assert 'angle=Side' in reference.url and 'seed=oak' in reference.url
    reference.close()
    def select(name,value):
        page.select_option('[name='+name+']',value)
    select("motion","collapse")
    page.wait_for_selector("output[data-state=settled]",timeout=60000)
    select("motion","Still")
    select("debug","Impact")
    select("species","Hippo")
    page.wait_for_selector('output[data-revision=hippo-1]')
    select("angle","Trophy")
    select("motion","walk")
    page.wait_for_selector('output[data-state=walk]')
    select("species","Elephant")
    page.wait_for_selector('output[data-revision=elephant-1][data-state=walk]')
    select("debug","Wireframe")
    select("body","Classic")
    page.wait_for_selector('output[data-revision=classic]')
    select("species","Elk")
    select("body","Field")
    assert "awaiting model review" in page.inner_text("output")
    assert page.evaluate("localStorage.getItem('trophy.v2')")=="sentinel"
    assert not errors,errors
    print("Reference, angled view, joints, impact, collapse, walking, wireframe, classic and saved data passed")
    b.close()
