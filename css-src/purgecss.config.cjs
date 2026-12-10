module.exports={
  content:['../*.html','../*.js','../js/*.js','../news.json','../search-index.json','../assets/vendor/**/*.js'],
  css:['legacy.css'],
  safelist:{
    standard:['in','on','open','scrolled','show-top','menu-open','has-readbar','armed','leaving','down','paused','tod-still','noimg',/^g-/,/^st-/],
    greedy:[/leaflet/]
  }
};
