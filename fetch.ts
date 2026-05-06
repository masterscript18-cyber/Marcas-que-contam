import https from 'https';

https.get('https://buildesignai.com/assets/index-rNrbjadP.css', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    // Extract root variables
    const rootMatches = data.match(/:root\s*{[^}]+}/g);
    if (rootMatches) {
        console.log("Root variables:\n", rootMatches[0].substring(0, 500));
    }

    // Extract hex codes globally just in case
    const hexRegex = /#[0-9a-fA-F]{3,6}/g;
    const matches = data.match(hexRegex);
    if (matches) {
      const counts: Record<string, number> = {};
      matches.forEach(m => {
        const hex = m.toUpperCase();
        counts[hex] = (counts[hex] || 0) + 1;
      });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      console.log('\nTop hex codes in CSS:', sorted.slice(0, 15));
    }
  });
}).on('error', (e) => {
    console.error("Error fetching CSS", e);
});
