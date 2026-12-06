/** Small, decorative version of WaterMascot: its original silhouette and oval eyes. */
export function SimpleWaterMascot() {
  return <svg viewBox="45 35 480 525" aria-hidden="true" focusable="false">
    <g className="feeling-body">
      <path className="feeling-shape" d="M390 55 C450 55 503 102 503 160 C503 220 435 245 435 303 C435 360 502 391 502 449 C502 506 459 538 405 538 C343 538 329 484 268 477 C216 470 180 475 137 448 C84 414 65 358 68 300 C70 240 97 198 146 172 C189 150 243 149 295 104 C325 77 353 53 390 55 Z"/>
      <g className="feeling-face feeling-eyes">
        <path d="M267 252 C283 250 295 271 293 293 C292 316 281 331 266 329 C250 328 241 311 242 291 C242 270 252 253 267 252 Z"/>
        <path d="M343 246 C360 247 373 269 372 292 C372 316 359 335 344 333 C327 333 317 313 318 291 C319 268 329 246 343 246 Z"/>
      </g>
    </g>
  </svg>;
}
