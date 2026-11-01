export const THEME_STORAGE_KEY = 'theme'

// Runs in <head> before paint so a saved dark theme never flashes light.
export const themeScript = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='dark')document.documentElement.classList.add('dark')}catch(e){}`
