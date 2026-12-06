/** Small, decorative version of WaterMascot: its original silhouette and oval eyes. */
export function SimpleWaterMascot({mood = .5}: {mood?: number}) {
  const expression = Math.max(0, Math.min(1, mood));
  return <svg viewBox="45 35 480 525" aria-hidden="true" focusable="false">
    <g className="feeling-body">
      <path className="feeling-shape" d="M390 55 C450 55 503 102 503 160 C503 220 435 245 435 303 C435 360 502 391 502 449 C502 506 459 538 405 538 C343 538 329 484 268 477 C216 470 180 475 137 448 C84 414 65 358 68 300 C70 240 97 198 146 172 C189 150 243 149 295 104 C325 77 353 53 390 55 Z"/>
      <g className="feeling-face"><g className="feeling-eyes">
        <path d="M267 252 C283 250 295 271 293 293 C292 316 281 331 266 329 C250 328 241 311 242 291 C242 270 252 253 267 252 Z"/>
        <path d="M343 246 C360 247 373 269 372 292 C372 316 359 335 344 333 C327 333 317 313 318 291 C319 268 329 246 343 246 Z"/>
      </g>
        <path className="feeling-mouth" d={`M${280+8*expression} ${347+10*expression} Q307 ${373-35*expression} ${334-8*expression} ${347+10*expression}`} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
        <path className="feeling-brows" d="M242 248 Q263 252 282 264 M328 264 Q348 252 370 248" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity={Math.max(0,expression-.5)*2}/>
      </g>
    </g>
  </svg>;
}
