"""Build self-contained wordmark SVGs (subset fonts embedded as base64, no external requests).
usage: python3 make_wordmark.py <fonts_dir> [viewbox]   (viewbox like "0 0 240 80")"""
import base64, os, sys
fonts, vb = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else '0 0 420 80')
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'brand')
fr = base64.b64encode(open(os.path.join(fonts, 'fr.woff2'), 'rb').read()).decode()
inter = base64.b64encode(open(os.path.join(fonts, 'in.woff2'), 'rb').read()).decode()
SHIELD = 'M32 3 57 11.5V30c0 16.2-10.6 26.6-25 31C17.6 56.6 7 46.2 7 30V11.5Z'
P = 'M22 16h12.6C40.6 16 44.5 20 44.5 26S40.6 36 34.6 36H29.5v10H22ZM29.5 22.5v7h4.6c2.3 0 3.6-1.3 3.6-3.5s-1.3-3.5-3.6-3.5Z'
CHEV = 'M21 49.5 32 54l11-4.5'
for suffix, word, sub in (('', '#14213d', '#3b4763'), ('-white', '#ffffff', '#c9d0e2')):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Paladin Web Studio">
  <!-- Self-contained: the letters use subset copies of Fraunces and Inter (SIL Open Font License), embedded below. -->
  <style>
    @font-face{{font-family:"PWS Fraunces";src:url(data:font/woff2;base64,{fr}) format("woff2");font-weight:650}}
    @font-face{{font-family:"PWS Inter";src:url(data:font/woff2;base64,{inter}) format("woff2");font-weight:650}}
    .w{{font-family:"PWS Fraunces",Georgia,serif;font-weight:650;font-size:40px;fill:{word};letter-spacing:-.5px}}
    .s{{font-family:"PWS Inter",Arial,sans-serif;font-weight:650;font-size:13.5px;letter-spacing:4.2px;fill:{sub}}}
  </style>
  <g id="art">
    <g transform="translate(0 4) scale(1.125)">
      <path d="{SHIELD}" fill="#1f4fb8"/>
      <path d="{P}" fill="#ffffff" fill-rule="evenodd"/>
      <path d="{CHEV}" fill="none" stroke="#f2b632" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <text class="w" x="86" y="44">Paladin</text>
    <text class="s" x="88" y="66">WEB STUDIO</text>
  </g>
</svg>
'''
    open(os.path.join(B, f'logo-wordmark{suffix}.svg'), 'w').write(svg)
print('ok', vb)
