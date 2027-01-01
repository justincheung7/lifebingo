import * as React from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {readFileSync, writeFileSync} from "node:fs"
import {Button, Input, Textarea} from "./controls"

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
section("profile",<><label>Display name<Input id="display-name" autoComplete="name" maxLength={60} required/></label><Button type="submit">Save profile</Button></>)
section("code",<><Input required id="welcome-code-value" maxLength={40} placeholder="XXXX-XXXX" autoCapitalize="characters" spellCheck={false} autoFocus/>
  <p id="code-error" className="error" role="alert"/><Button type="submit">Continue</Button><Button variant="outline" className="close" type="button">Skip for now</Button></>)
section("rename",<><label>Board name<Input id="board-name" maxLength={60} required/></label><Button type="submit">Save board name</Button></>)
if(source!==original)writeFileSync(file,source)
