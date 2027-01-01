// Adapted from shadcn/ui new-york-v4 Button, Input and Textarea.
// Keep the app's existing CSS variables and use scoped classes instead of Tailwind resets.
import * as React from "react"
export function Input({className="",type,...props}:React.ComponentProps<"input">){
  return <input type={type} data-slot="input" className={("ui-field "+className).trim()} {...props}/>
}
export function Textarea({className="",...props}:React.ComponentProps<"textarea">){
  return <textarea data-slot="textarea" className={("ui-field "+className).trim()} {...props}/>
}
