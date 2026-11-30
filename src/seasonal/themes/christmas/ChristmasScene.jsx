import { useEffect, useRef } from "react";

function Star({ x, y, size = 8, color = "#b18742", animated = false }) {
  return <g transform={`translate(${x} ${y})`}><path className={animated ? "christmas-scene-twinkle" : undefined} d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z" fill={color} transform={`scale(${size / 10})`} /></g>;
}

function Sprig({ x, y, angle = 0, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} strokeLinecap="round" fill="none">
    <path d="M0 0 Q48 -5 100 0" stroke="#93754e" strokeWidth="2"/>
    {Array.from({ length: 13 }, (_, i) => {
      const px = 4 + i * 6.5, h = 20 - i * .9;
      return <path key={i} d={`M${px} 0 q7 ${-h * .6} 15 ${-h} M${px} 0 q7 ${h * .6} 15 ${h}`} stroke={["#235746","#447d63","#719875"][i % 3]} strokeWidth={i % 3 === 0 ? 2 : 1.3}/>;
    })}
  </g>;
}

function Bow({ x, y, scale = 1, color = "#782f40" }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 0 Q-19 -19 -24 -5 Q-26 8 0 2 Q26 8 24 -5 Q19 -19 0 0Z" fill={color} stroke="#d9b775" strokeWidth=".8"/>
    <path d="M-3 3 L-14 24 -5 20 0 25 4 5 M3 3 L14 24 5 20 0 25 -4 5" fill={color}/>
    <rect x="-5" y="-5" width="10" height="9" rx="3" fill={color} stroke="#d9b775" strokeWidth=".7"/>
  </g>;
}

function Gift({ x, y, w = 44, h = 37, color = "#327b65", ribbon = "#d9b775" }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="3" fill={color} stroke="#173f36" strokeOpacity=".25"/>
    <path d={`M${w*.43} 0 h${w*.14} v${h} h-${w*.14}Z M0 ${h*.46} h${w} v5 H0Z`} fill={ribbon}/>
    <rect x="-2" y="-2" width={w+4} height="8" rx="2" fill={color} stroke={ribbon} strokeWidth=".7"/>
    <Bow x={w/2} y={-3} scale={.44} color={ribbon}/>
  </g>;
}

function Bell({ x, y, angle = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <g className="christmas-scene-bell">
      <path d="M0 -17 C-15 -17 -15 1 -19 10 Q0 17 19 10 C15 1 15 -17 0 -17Z" fill="#d9b775" stroke="#9c7637" strokeWidth="1"/>
      <ellipse cy="10" rx="19" ry="5" fill="#b18742"/><circle cy="15" r="4" fill="#9c7637"/>
      <path d="M-8 -12 Q-13 -4 -12 5" fill="none" stroke="#fff0c9" strokeWidth="2" strokeLinecap="round"/>
      <circle cy="-19" r="3" fill="none" stroke="#b18742" strokeWidth="2"/>
    </g>
  </g>;
}

function Candy({ x, y, angle = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" strokeLinecap="round">
    <path d="M0 29 V-15 C0 -34 25 -34 25 -15" stroke="#b18742" strokeWidth="11"/>
    <path d="M0 29 V-15 C0 -34 25 -34 25 -15" stroke="#fff8ec" strokeWidth="9"/>
    <path d="M0 29 V-15 C0 -34 25 -34 25 -15" stroke="#a44753" strokeWidth="9" strokeDasharray="5 9"/>
  </g>;
}

function Gingerbread({ x, y, scale = 1, angle = 0, color = "#327b65" }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M-13 -12 Q-25 -11 -27 0 Q-29 8 -20 9 L-11 4 -15 26 Q-12 34 -5 29 L0 15 5 29 Q12 34 15 26 L11 4 20 9 Q29 8 27 0 Q25 -11 13 -12 A15 15 0 1 0 -13 -12Z" fill="#c59055" stroke="#9a6335" strokeWidth="1.3"/>
    <path d="M-7 -19 Q0 -13 7 -19 M-22 1l6 3 M22 1l-6 3 M-12 23l7 2 M12 23l-7 2" fill="none" stroke="#fff8ec" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="-5" cy="-25" r="1.8" fill="#573824"/><circle cx="5" cy="-25" r="1.8" fill="#573824"/>
    <circle cy="4" r="2.8" fill={color}/><circle cy="12" r="2.8" fill={color}/>
    <path d="M-9 -8 L0 -4 9 -8 9 0 0 -4 -9 0Z" fill={color}/>
  </g>;
}

function Lantern({ x, y, size = 1, delay = 0 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 -46 V-25" stroke="#b18742" strokeWidth="1.3"/>
    <path d="M-16 -23 L0 -32 16 -23 12 19 H-12Z" fill="#173f36" stroke="#b18742" strokeWidth="1.3"/>
    <path d="M-10 -18H10L8 14H-8Z" fill="#e9c47e" className="christmas-scene-lantern" style={{animationDelay: delay+"s"}}/>
    <path d="M0 -20 V16 M-13 20H13" stroke="#b18742" strokeWidth="2"/>
    <path d="M0 11 Q-7 6 0 -4 Q7 6 0 11Z" fill="#fff8ec"/>
  </g>;
}

function House({ x, y, scale = 1, color = "#327b65" }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-19" y="-28" width="38" height="37" rx="2" fill={color} stroke="#d9b775" strokeWidth=".8"/>
    <path d="M-26 -27 L0 -48 26 -27Z" fill="#fff8ec" stroke="#d9b775" strokeWidth=".8"/>
    <rect x="-5" y="-5" width="10" height="14" rx="1" fill="#173f36"/>
    {[-12, 12].map((a,i)=><rect key={a} x={a-4} y="-20" width="8" height="10" rx="1" fill="#ffe7ae" className="christmas-scene-lantern" style={{animationDelay: -i*1.4+"s"}}/>)}
    <path d="M-12 -20v10 M12 -20v10 M-16 -15h8 M8 -15h8" stroke="#b18742" strokeWidth=".8"/>
  </g>;
}

function Fir({ x, y, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-3" y="10" width="6" height="10" fill="#93754e"/>
    <path d="M0 -31 -17 -5 -10 -5 -24 13 H24 L10 -5 17 -5Z" fill="#327b65" stroke="#173f36" strokeWidth=".7"/>
    <path d="M-13 -9 L0 -29 13 -9 M-17 6 Q0 14 17 6" fill="none" stroke="#fff8ec" strokeOpacity=".8" strokeWidth="2"/>
  </g>;
}

function Divider({ color = "#b18742" }) {
  return <g fill="none" stroke={color} strokeWidth="1" opacity=".65"><path d="M115 51 H210 M310 51 H405"/><circle cx="110" cy="51" r="2" fill={color}/><circle cx="410" cy="51" r="2" fill={color}/></g>;
}

function SceneArt({ type }) {
  switch(type) {
    case "trust": return <>
      <path d="M80 51 Q170 22 260 51 T440 51" fill="none" stroke="#b18742" strokeWidth="1.2"/>
      {Array.from({length:13},(_,i)=><Star key={i} x={90+i*28} y={51+((i%3)-1)*9} size={i%3===0?7:4} animated/>)}
      <Sprig x={65} y={52} angle={180} scale={.58}/><Sprig x={455} y={52} scale={.58}/>
    </>;
    case "ceo": return <>
      <Divider/><Sprig x={222} y={51} angle={180} scale={.95}/><Sprig x={298} y={51} scale={.95}/>
      <g transform="translate(260 44)"><circle r="28" fill="none" stroke="#235746" strokeWidth="7"/>
        {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30})`}><ellipse cx="1" cy="-29" rx="5" ry="11" transform="rotate(-30 1 -29)" fill={i%2?"#719875":"#327b65"}/></g>)}
        <circle cx="-18" cy="-19" r="3.5" fill="#782f40"/><circle cx="18" cy="-19" r="3.5" fill="#782f40"/>
      </g>
      <Bow x={260} y={23} scale={.72}/><Bell x={251} y={56} angle={-12}/><Bell x={269} y={56} angle={12}/>
      <Star x={95} y={31} animated/><Star x={425} y={67} animated/>
    </>;
    case "services": return <>
      <Divider/><Candy x={180} y={46} angle={-22}/><Candy x={340} y={46} angle={22}/>
      <g className="christmas-scene-gift"><Gift x={216} y={49} w={44} h={36} color="#782f40"/><Gift x={264} y={35} w={49} h={50}/><Gift x={300} y={61} w={27} h={24} color="#d9b775" ribbon="#782f40"/></g>
      <Star x={145} y={27} size={6} animated/><Star x={367} y={20} size={9} animated/><Star x={394} y={72} size={5}/>
    </>;
    case "technology": return <>
      <g fill="none" stroke="#b18742" strokeWidth="1.2" opacity=".7"><path d="M40 72H118L147 42H203 M317 42H373L402 72H480"/><circle cx="40" cy="72" r="3"/><circle cx="480" cy="72" r="3"/></g>
      <g transform="translate(260 49)">
        <ellipse rx="77" ry="23" transform="rotate(-20)" fill="none" stroke="#b18742" strokeWidth="1.2"/>
        <ellipse rx="77" ry="23" transform="rotate(20)" fill="none" stroke="#327b65" strokeWidth="1.2"/>
        <g className="christmas-scene-crystal" stroke="#327b65" strokeWidth="2" strokeLinecap="round">
          {Array.from({length:6},(_,i)=><g key={i} transform={`rotate(${i*60})`}><path d="M0 0 V-34 M0 -25 L-7 -31 M0 -25 L7 -31 M0 -15 L-7 -21 M0 -15 L7 -21" fill="none"/></g>)}
          <circle r="6" fill="#d9b775" stroke="#b18742"/>
        </g>
        <g className="christmas-scene-orbit"><circle cx="70" cy="0" r="4" fill="#782f40"/><circle cx="-70" cy="0" r="4" fill="#d9b775"/></g>
      </g>
      <Star x={126} y={24} animated/><Star x={394} y={24} color="#327b65" animated/>
    </>;
    case "about": return <>
      <Divider/><Sprig x={185} y={67} angle={180} scale={.65}/><Sprig x={335} y={67} scale={.65}/>
      <Gingerbread x={210} y={50} angle={-8}/><Gingerbread x={310} y={50} angle={8} color="#782f40"/>
      <Gingerbread x={260} y={66} scale={.68} color="#d9b775"/>
      <path d="M260 31 C240 17 249 6 260 16 C271 6 280 17 260 31Z" fill="#a44753"/>
      <Star x={142} y={27} animated/><Star x={378} y={27} animated/>
    </>;
    case "events": return <>
      <path d="M72 12 Q166 39 260 12 Q354 39 448 12" stroke="#b18742" strokeWidth="1.4" fill="none"/>
      <Lantern x={150} y={53} size={.82}/><Lantern x={260} y={54} size={1.05} delay={-2}/><Lantern x={370} y={53} size={.82} delay={-1}/>
      {[97,205,315,423].map((x,i)=><Star key={x} x={x} y={37+i%2*23} size={i%2?7:11} animated/>)}
      <path d="M77 77 q15 -13 30 0 M413 77 q15 -13 30 0" fill="none" stroke="#327b65" strokeWidth="1.5"/>
    </>;
    case "contact": return <>
      <Divider/><Sprig x={202} y={76} angle={180} scale={.85}/><Sprig x={318} y={76} scale={.85}/>
      <g transform="translate(203 17)"><path d="M12 63 V82" stroke="#93754e" strokeWidth="6"/><rect x="0" y="0" width="68" height="55" rx="20" fill="#782f40" stroke="#b18742" strokeWidth="1.5"/>
        <path d="M16 0 H48 Q68 0 68 20 V55 H18 V20 Q18 0 16 0Z" fill="#a44753"/>
        <path d="M48 17 V-5 H65 V5 H48" fill="#d9b775" stroke="#b18742" strokeWidth="1"/>
        <rect x="6" y="21" width="18" height="5" rx="2" fill="#173f36"/></g>
      <g transform="translate(283 35) rotate(9)"><g className="christmas-scene-letter"><rect width="59" height="37" rx="3" fill="#fff8ec" stroke="#b18742" strokeWidth="1.5"/><path d="M0 1 L29.5 22 59 1 M0 37 L20 18 M59 37 L39 18" fill="none" stroke="#b18742"/><circle cx="29.5" cy="22" r="5" fill="#782f40"/></g></g>
      <Star x={154} y={29} animated/><Star x={378} y={61} animated/>
    </>;
    case "promo": return <>
      <path d="M111 83H409" stroke="#b18742" strokeWidth="1.6"/>
      <g className="christmas-scene-train">
        <g fill="#173f36" stroke="#d9b775" strokeWidth="1.6">{[173,203,250,282,326,358].map(x=><circle key={x} cx={x} cy="76" r="9"/>)}</g>
        <rect x="158" y="48" width="57" height="21" rx="3" fill="#782f40"/><path d="M177 28 H209 V55 H177Z" fill="#327b65" stroke="#d9b775"/>
        <rect x="185" y="34" width="14" height="14" rx="2" fill="#fff0c9"/><rect x="163" y="35" width="8" height="17" fill="#d9b775"/>
        <path d="M153 65 L143 72 H161 M215 63 H235 M294 63 H310" stroke="#b18742" strokeWidth="3" fill="none"/>
        <rect x="235" y="53" width="59" height="15" rx="2" fill="#327b65"/><rect x="310" y="53" width="59" height="15" rx="2" fill="#782f40"/>
        <Gift x={241} y={28} w={25} h={25} color="#782f40"/><Gift x={267} y={19} w={22} h={34} color="#d9b775" ribbon="#782f40"/>
        <Gift x={316} y={22} w={25} h={31}/><Gift x={342} y={32} w={20} h={21} color="#d9b775" ribbon="#782f40"/>
      </g>
      <g className="christmas-scene-smoke" fill="#b18742" opacity=".55"><circle cx="166" cy="25" r="4"/><circle cx="159" cy="15" r="5"/><circle cx="146" cy="8" r="6"/></g>
      <Star x={100} y={43} animated/><Star x={420} y={37} animated/>
    </>;
    case "footer": return <>
      <path d="M55 82 Q150 74 260 82 T465 82" stroke="#d9b775" strokeWidth="1.5" fill="none"/>
      <Fir x={90} y={64} scale={.8}/><House x={144} y={71} scale={.86} color="#782f40"/><House x={196} y={70} scale={1.05}/><Fir x={240} y={58} scale={1.2}/>
      <House x={285} y={72} scale={.85} color="#782f40"/><House x={339} y={70} scale={1.12}/><Fir x={393} y={62} scale={.94}/><Fir x={430} y={67} scale={.68}/>
      <Star x={260} y={13} size={12} color="#ffe7ae" animated/><Star x={110} y={20} color="#d9b775" animated/><Star x={407} y={22} color="#d9b775" animated/>
      <circle cx="367" cy="11" r="8" fill="#fff0c9" opacity=".65"/>
    </>;
    default: return null;
  }
}

export default function ChristmasScene({ type }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.visible = entry.isIntersecting ? "true" : "false";
    }, { rootMargin: "80px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={"christmas-scene christmas-scene--" + type} aria-hidden="true">
    <svg viewBox="0 0 520 100" focusable="false"><SceneArt type={type}/></svg>
  </div>;
}
