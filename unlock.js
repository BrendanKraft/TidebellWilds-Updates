'use strict'
const form=document.getElementById('gate')
const statusLine=document.getElementById('status')
const button=document.getElementById('unlock')
const input=document.getElementById('passphrase')
const link=document.getElementById('download')
const panel=document.getElementById('inside')
async function openInvite(phrase,data){
  if(data.length<64 || data.length>1048576)throw Error()
  const secret=await crypto.subtle.importKey('raw',new TextEncoder().encode(phrase),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:data.subarray(0,16),iterations:600000,hash:'SHA-256'},
    secret,{name:'AES-GCM',length:256},false,['decrypt'])
  return crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(16,28)},key,data.subarray(28))
}
form.addEventListener('submit',async event=>{
  event.preventDefault()
  if(button.disabled)return
  if(!globalThis.crypto?.subtle){statusLine.textContent='Please open the HTTPS invitation in a current browser.';return}
  button.disabled=true
  statusLine.textContent='Checking your invitation…'
  const phrase=input.value.trim()
  input.value=''
  let data
  try{
    const res=await fetch('invitation.bin',{redirect:'error',cache:'no-store',credentials:'omit'})
    if(!res.ok)throw Error()
    data=new Uint8Array(await res.arrayBuffer())
    const launcher=await openInvite(phrase,data)
    link.href=URL.createObjectURL(new Blob([launcher],{type:'application/octet-stream'}))
    link.download='Tidebell-Wilds-Launcher.exe'
    form.hidden=true
    panel.hidden=false
    statusLine.textContent=''
    link.focus()
  }catch{
    statusLine.textContent=data?'Could not unlock the installer. Check your invite passphrase.':'Could not reach the installer. Please try again.'
    button.disabled=false
    input.focus()
  }
})
