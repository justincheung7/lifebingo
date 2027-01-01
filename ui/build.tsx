import * as React from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {readFileSync, writeFileSync} from "node:fs"
import {Button} from "@/components/ui/button"
import {Input, Textarea} from "./controls"

// Render at build time. The existing controller owns the DOM and all user data.
const file="worker.mjs"
const original=readFileSync(file,"utf8")
let source=original
function section(key:string,node:React.ReactNode){
  const start="<!-- ui:"+key+" -->", end="<!-- /ui:"+key+" -->"
  const a=source.indexOf(start), b=source.indexOf(end)
  if(a<0||b<a) throw new Error("Missing control "+key)
  const html=renderToStaticMarkup(node)
  source=source.slice(0,a+start.length)+html+source.slice(b)
}
section("templates",<>
  <template id="ui-icon"><Button type="button" size="icon" variant="ghost"/></template>
  <template id="ui-ghost"><Button type="button" variant="ghost"/></template>
  <template id="ui-member"><Button asChild variant="outline" size="sm"><a className="view-member"/></Button></template>
  <template id="ui-small"><Button type="button" variant="outline" size="sm"/></template>
  <template id="ui-input"><Input/></template>
  <template id="ui-textarea"><Textarea/></template>
  <template id="ui-outline"><Button variant="outline" type="button"/></template>
  <template id="ui-primary"><Button type="button"/></template>
</>)
section("title",<Input id="list-title" maxLength={60} required/>)
section("paste",<Button variant="outline" id="list-paste" aria-expanded="false" aria-controls="paste-panel">Paste a list of goals</Button>)
section("lines",<Textarea id="list-lines" rows={5} maxLength={12000}/>)
section("apply",<Button variant="outline" id="list-apply">Add to list</Button>)
section("actions",<><Button id="list-save">Save and see my board</Button><Button variant="outline" id="list-cancel" hidden>Cancel</Button></>)
section("footer",<><Button id="next">Add a goal</Button><Button variant="outline" id="import-board" type="button">Import goals</Button></>)
section("profile",<><label>Display name<Input id="display-name" autoComplete="name" maxLength={60} required/></label><div className="actions"><Button type="submit">Save profile</Button><Button type="button" variant="outline" id="signout" hidden>Sign out</Button></div></>)
section("code",<><Input required id="welcome-code-value" maxLength={40} placeholder="XXXX-XXXX" autoCapitalize="characters" spellCheck={false} autoFocus/>
  <p id="code-error" className="error" role="alert"/><Button type="submit">Continue</Button><Button variant="outline" className="close" type="button">Skip for now</Button></>)
section("rename",<><label>Board name<Input id="board-name" maxLength={60} required/></label><Button type="submit">Save board name</Button></>)
section("board-edit",<Button id="edit-board" type="button" variant="ghost" size="icon" aria-label="Edit board and goals" title="Edit board and goals"><span aria-hidden="true">✎</span></Button>)
section("photo",<Input id="profile-photo" type="file" accept="image/*"/>)
section("import-file",<Input type="file" id="import-file" accept=".txt,text/plain"/>)
section("import-text",<Textarea id="import-text" maxLength={12000} rows={7} placeholder={"1. Watch a sunrise | Take a photo\n2. Host a potluck | Invite six friends"}/>)
section("settings-edit",<Button variant="outline" id="settings-edit">Edit</Button>)
section("digest",<Button variant="outline" id="digest-toggle" disabled>Checking preference…</Button>)
section("celebration-back",<Button id="celebration-back" autoFocus>Back to board</Button>)
section("review",<><Button type="button" id="import-review">Preview goals</Button><Button type="button" variant="outline" id="import-prompt">Copy ChatGPT prompt</Button></>)
section("save-import",<><Button type="button" id="import-save">Add to board</Button><Button type="button" variant="outline" id="import-back">Edit list</Button></>)
for (const [index,label] of ["Close invitation","Close goal drawer","Close goal import","Close","Close board name editor"].entries()){
  section("close-"+index,<Button className="close" variant="ghost" size="icon" type="button" aria-label={label}><span aria-hidden="true">×</span></Button>)
}

// Keep the single-file Worker deployable without a client-side framework.
const css=readFileSync("ui/system.css","utf8").trim()
const cssRegion=/\/\* ui:system \*\/[\s\S]*?\/\* end:system \*\//
if(!cssRegion.test(source)) throw new Error("Missing stylesheet markers")
source=source.replace(cssRegion,()=> "/* ui:system */\n"+css+"\n/* end:system */")
if(source!==original)writeFileSync(file,source)
