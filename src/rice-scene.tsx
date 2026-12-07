export const kitchenWidth = 400;
export const kitchenHeight = 244;

const riceFill = [
  '',
  'M279 168h7v-4h9v-3h10v3h8v4h7v7h-8v4h-25v-3h-8z',
  'M255 163h9v-4h14v-4h13v2h10v-3h12v4h13v4h9v10h-7v6h-17v3h-25v-3h-17v-5h-14z',
  'M243 157h7v-4h12v-4h64v4h12v4h8v7h-7v5h-13v4h-63v-4h-12v-5h-8z',
  'M243 157h5v-9h6v-10h6v-7h8v-6h10v-5h13v-2h15v2h12v5h9v7h7v8h6v9h6v15h-7v6h-14v4h-63v-4h-13v-6h-6z',
] as const;

export function KitchenScene({ portion }: { portion: number }) {
  return <svg className="rice-art" viewBox="0 0 400 244" shapeRendering="crispEdges" aria-hidden="true">
    <defs>
      <pattern id="kitchen-tiles" width="32" height="24" patternUnits="userSpaceOnUse">
        <path fill="#dacaac" d="M0 0h32v24H0z" /><path fill="#ede0c0" d="M1 1h30v22H1z" /><path fill="#f6e9c8" d="M2 2h28v1H2z" />
      </pattern>
      <pattern id="rice-grains" width="17" height="13" patternUnits="userSpaceOnUse">
        <path fill="#dacfad" d="M1 3h4v1H1zm9 5h5v1h-5zM3 11h2v1H3z" />
        <path fill="#fff8dc" d="M6 2h3v2H6zm7 3h3v1h-3zM1 7h4v1H1z" />
      </pattern>
    </defs>
    <path fill="url(#kitchen-tiles)" d="M0 0h400v146H0z" />
    <path fill="#c5a781" d="M0 139h400v105H0z" /><path fill="#e3bd89" d="M0 146h400v83H0z" />
    <path fill="#f0d19a" d="M0 146h400v4H0z" />
    <path fill="#ac825c" opacity=".45" d="M0 179h400v1H0zm0 32h400v1H0zM70 150h1v79h-1zm118 0h1v79h-1zm138 0h1v79h-1z" />
    <path fill="#997254" d="M0 229h400v15H0z" /><path fill="#bc9061" d="M0 229h400v4H0z" />
    <path fill="#8d7659" opacity=".37" d="M51 203h130v5H51zm188 5h118v4H239z" />

    {/* The lid is hinged behind the pot, leaving the rice and steam visible. */}
    <path fill="#765b4a" d="M51 105V67h6V56h11V47h22v-5h48v5h20v8h12v11h7v38z" />
    <path fill="#d9c49c" d="M56 101V68h7V58h11v-7h20v-4h42v4h20v7h11v10h5v33z" />
    <path fill="#f5e7c8" d="M63 91V70h6v-9h12v-5h17v-4h34v4h19v6h10v8h5v21z" />
    <path fill="#b4a080" d="M70 81h5V70h13v-7h52v4h13v7h7v14h-7v7H80v-7H70z" />
    <path fill="#8e7f6b" d="M80 81h6v-7h64v5h7v11h-14v4H89v-4h-9z" />
    <path fill="#f1dfb7" d="M80 57h13v-3h42v4h13v4H80z" />
    <path fill="#776658" d="M92 98h49v11H92z" />

    <g className="rice-steam" stroke="#fff8e4" strokeWidth="3" fill="none">
      <path d="M95 123v-7h4v-7h-5v-8h4v-9" />
      <path d="M118 115v-8h6v-9h-6v-7h4v-10" />
      <path d="M141 125v-8h5v-7h-5v-8h5v-9" />
    </g>
    <path fill="#78604d" d="M45 121h7v-9h13v-6h25v-4h50v4h22v6h15v9h8v62h-7v11h-12v8H64v-7H52v-12h-7z" />
    <path fill="#e8d6aa" d="M50 124h130v58h-8v10h-11v5H68v-6H56v-10h-6z" />
    <path fill="#f8ebc8" d="M55 139h118v34h-8v9H63v-8h-8z" />
    <path fill="#c3aa7b" d="M61 189h105v5H68v-3h-7zm-5-15h7v6h13v5H63v-5h-7z" />
    <path fill="#eae1c2" d="M50 121h9v-7h14v-5h20v-3h47v3h20v6h13v6h8v12h-8v7h-15v5H75v-4H60v-7H50z" />
    <path fill="#827362" d="M58 123h10v-7h24v-5h49v4h21v7h10v10h-11v6H70v-6H58z" />
    <path fill="#ede2be" transform={`translate(0 ${Math.min(portion, 4)})`} d="M67 127h8v-6h14v-4h13v2h10v-4h15v2h13v3h15v5h9v7h-9v4H74v-4h-7z" />
    <path fill="url(#rice-grains)" d="M67 127h8v-6h14v-4h13v2h10v-4h15v2h13v3h15v5h9v7h-9v4H74v-4h-7z" opacity=".7" />
    <path fill="#ab9679" d="M92 154h48v24H92z" /><path fill="#eeddb2" d="M94 156h44v20H94z" />
    <path fill="#68715a" d="M105 160h20v7h-20z" /><path fill="#d9d3a5" d="M111 162h9v2h-9z" />
    <path fill="#b06547" d="M108 170h8v3h-8z" /><path fill="#8f9b61" d="M120 170h7v3h-7z" />

    <path fill="#766954" d="M239 156h7v-6h14v-5h69v5h14v6h7v20h-7v13h-8v8h-14v7h-54v-7h-13v-8h-8v-13h-7z" />
    <path fill="#f6e9cc" d="M243 159h103v16h-7v12h-8v8h-13v5h-48v-5h-13v-8h-8v-12h-6z" />
    <path fill="#ded1ac" d="M246 157h6v-4h14v-4h57v4h13v4h7v12h-11v7h-17v4h-41v-4h-17v-7h-11z" />
    <path fill="#bba783" d="M254 165h13v5h13v4h34v-4h16v-5h9v5h-10v7h-15v4h-40v-4h-14v-6h-6z" />
    {portion > 0 && <g>
      <path fill={portion === 4 ? '#fdf0c9' : '#f5eac9'} stroke="#d2bd92" strokeWidth="1" d={riceFill[portion]} />
      <path fill="url(#rice-grains)" d={riceFill[portion]} />
      {portion === 4 && <path fill="#fff7db" d="M278 125h16v-3h20v3h8v3h-44z" />}
    </g>}
    <path fill="#365d9a" d="M242 166h8v5h13v4h64v-4h12v-5h8v5h-7v5h-13v4h-64v-4h-14v-5h-7z" />
    <path fill="#f7e9c8" d="M256 183h77v5h-8v8h-9v4h-44v-4h-9v-8h-7z" />
    <g fill="#315a9c">
      <path d="M269 181h3v3h3v3h-3v3h-3v-3h-3v-3h3zm48 0h3v3h3v3h-3v3h-3v-3h-3v-3h3zm-24 0h4v3h4v3h-4v4h-4v-4h-4v-3h4z" />
      <path d="M275 193h11v-2h5v3h8v-3h5v2h11v2h-40z" />
    </g>
    <path fill="#6882a0" d="M271 200h48v2h-48z" />
  </svg>;
}

export function Spoon({ loaded }: { loaded: boolean }) {
  return <svg viewBox="0 0 81 29" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#766554" d="M1 8h4V4h6V2h16v3h6v4h5v3h37v2h5v5h-5v3H37v3h-6v3H11v-3H5v-4H1z" />
    <path fill="#e9dab6" d="M4 9h4V6h21v3h5v3h5v3h37v5H37v3h-7v2H12v-3H8v-4H4z" />
    <path fill="#fff0c8" d="M10 7h18v3h-7v3H7v-3h3zm31 10h33v1H41z" />
    {loaded && <path fill="#fff0c3" stroke="#beab7e" d="M7 17v-4h4v-3h5V8h9v3h5v4h4v4h-5v3H12v-3H7z" />}
  </svg>;
}
