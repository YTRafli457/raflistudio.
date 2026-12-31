export const base='https://rafli.studio'
export const selaHost='sela.rafli.studio'
export const selaOrigin='https://'+selaHost
export const oldPage=base+'/sela'
export const newPage=selaOrigin+'/'
export const newPlayer='https://play.rafli.studio/'
export const oldPlayer='https://sela-lyrics-rafli.vercel.app/'

// Keep public links on a working origin until DNS and HTTPS have been verified.
export const siteReady=false
export const playerReady=false
export const root=siteReady?newPage:oldPage
export const playerUrl=playerReady?newPlayer:oldPlayer
