/* ==========================================================
   Chọn theme + watermark toán học
   - 3 theme: light (sách) · dark (navy) · academia (dark academia)
   - nhớ lựa chọn bằng localStorage, phát sự kiện "themechange"
   - nạp file này trong <head>, KHÔNG defer, để tránh nháy màu
   ========================================================== */
(() => {
  const THEMES = [["light", "☀", "Sáng"], ["dark", "☾", "Tối"], ["academia", "✒", "Elegant"]];
  const KEY = "mml-theme", root = document.documentElement;
  let cur = root.dataset.theme || "academia";
  try { const s = localStorage.getItem(KEY); if (s && THEMES.some(t => t[0] === s)) cur = s; } catch (e) {}
  root.dataset.theme = cur;

  /* độ nhám giấy của theme Elegant: 0–200%, mặc định 100% */
  const PKEY = "mml-paper";
  let paper = 100;
  try { const v = parseInt(localStorage.getItem(PKEY), 10); if (v >= 0 && v <= 200) paper = v; } catch (e) {}
  function setPaper(v, save) {
    paper = Math.max(0, Math.min(200, Math.round(v)));
    root.style.setProperty("--paper-k", (paper / 100).toFixed(2));
    if (paper === 0) root.dataset.paper = "off"; else delete root.dataset.paper;
    if (save) try { localStorage.setItem(PKEY, String(paper)); } catch (e) {}
    document.querySelectorAll(".grain-pop input").forEach(i => { i.value = paper; });
    document.querySelectorAll(".grain-pop output").forEach(o => { o.textContent = paper ? paper + "%" : "tắt"; });
  }
  setPaper(paper, false);

  function set(name) {
    cur = name; root.dataset.theme = name;
    try { localStorage.setItem(KEY, name); } catch (e) {}
    document.querySelectorAll(".theme-switch button").forEach(b => b.classList.toggle("on", b.dataset.t === name));
    dispatchEvent(new CustomEvent("themechange", { detail: name }));
  }

  /* ---------- watermark: công thức + hình vẽ toán học ---------- */
  function wave(x0, y0, len, amp, k, f) {
    let d = ""; for (let i = 0; i <= 160; i++) { const x = i / 160, y = f ? f(x * k * 2 * Math.PI) : Math.sin(x * k * 2 * Math.PI);
      d += (i ? "L" : "M") + (x0 + x * len).toFixed(1) + "," + (y0 - y * amp).toFixed(1); } return d;
  }
  const sq5 = t => { let s = 0; for (let n = 1; n <= 9; n += 2) s += Math.sin(n * t) / n; return s * 4 / Math.PI; };
  const bell = (x0, y0, w, h) => { let d = ""; for (let i = 0; i <= 80; i++) { const u = i / 80 * 6 - 3; d += (i ? "L" : "M") + (x0 + (u + 3) / 6 * w).toFixed(1) + "," + (y0 - h * Math.exp(-u * u / 2)).toFixed(1); } return d; };
  // mỗi bài một bộ công thức; "^{…}" là số mũ. Chọn bằng <html data-wm="fourier|ns|quat|svd|cycloid|bezier|gamma|fractional|isomorphism|ode|fengshui|reuleaux|pid|tidal-lock|diffgeo|pww|probability|statistics|music|epsilon-delta|euler-characteristic|mcmc|jerk|counterintuitive|complex-numbers|conics|moments|rsa|complexity|vector-fields|stress|refraction|trig-identities|taylor|cyclic|distributions|conformal-maps|integrals|derivatives|algebraic-structures|home">
  const FORMULAS = {
    fourier: ["f(x) = a₀/2 + Σ (aₙ cos nx + bₙ sin nx)", "e^{iπ} + 1 = 0", "∫ sin(mx) · sin(nx) dx = π δₘₙ", "∂u/∂t = κ ∂²u/∂x²",
      "f̂(ξ) = ∫ f(t) e^{−2πiξt} dt", "1 − 1/3 + 1/5 − 1/7 + … = π/4", "Σ 1/n² = π²/6", "cₙ = (1/2π) ∫ f(x) e^{−inx} dx", "sin²θ + cos²θ = 1", "‖f‖² = Σ |cₙ|²"],
    ns: ["ρ (∂u/∂t + (u·∇)u) = −∇p + μ∇²u + ρf", "∇·u = 0", "ω = ∇ × u", "Du/Dt = ∂u/∂t + (u·∇)u",
      "p + ½ρv² + ρgh = const", "∂ρ/∂t + ∇·(ρu) = 0", "Re = ρUL/μ", "τ = μ ∂u/∂y", "F = m·a", "∮ u·dl = ∬ ω·dS"],
    quat: ["q = w + xi + yj + zk", "i² = j² = k² = ijk = −1", "v′ = q v q*", "|q|² = w² + x² + y² + z²",
      "q = cos(θ/2) + u sin(θ/2)", "slerp(q₀, q₁; t)", "q̇ = ½ ω q", "e^{θu} = cos θ + u sin θ", "ℍ ≅ ℝ⁴", "SU(2) → SO(3)"],
    svd: ["A = U Σ Vᵀ", "A = Σ σᵢ uᵢ vᵢᵀ", "AᵀA = V Σ² Vᵀ", "‖A − Aₖ‖₂ = σₖ₊₁",
      "A⁺ = V Σ⁺ Uᵀ", "κ(A) = σ₁ / σₙ", "‖A‖²_F = Σ σᵢ²", "A vᵢ = σᵢ uᵢ", "|det A| = Π σᵢ", "UᵀU = I"],
    cycloid: ["x = r(t − sin t)", "y = r(1 − cos t)", "T = π √(r/g)", "sin θ / v = const", "y (1 + y′²) = 2r",
      "L = 8r", "S = 3πr²", "dy/dx = cot(t/2)", "s̈ = −(g/4r) s", "δ ∫ ds / v = 0"],
    bezier: ["B(t) = Σ C(n,i) tⁱ (1−t)ⁿ⁻ⁱ Pᵢ", "lerp(A, B, t) = (1−t)A + tB", "B′(0) = n(P₁ − P₀)", "∫ bᵢ,ₙ dt = 1/(n+1)", "Σ bᵢ,ₙ(t) = 1",
      "cubic-bezier(.25, .1, .25, 1)", "k = 4(√2 − 1)/3", "C⁰ · G¹ · C¹", "L = ∫ |B′(t)| dt", "M 10 80 C 40 10, 65 10, 95 80"],
    gamma: ["Γ(x) = ∫ tˣ⁻¹ e⁻ᵗ dt", "Γ(x+1) = x Γ(x)", "Γ(½) = √π", "Γ(x) Γ(1−x) = π / sin πx", "n! ≈ √(2πn) (n/e)ⁿ",
      "Γ′(1) = −γ", "B(a,b) = Γ(a)Γ(b)/Γ(a+b)", "Vₙ = π^{n/2} / Γ(n/2+1)", "∫ e^{−x²} dx = √π", "ψ(x+1) = ψ(x) + 1/x"],
    fractional: ["Dᵅ xᵐ = Γ(m+1)/Γ(m+1−α) xᵐ⁻ᵅ", "Iᵅ f = 1/Γ(α) ∫ (x−t)ᵅ⁻¹ f(t) dt", "Iᵅ Iᵝ = Iᵅ⁺ᵝ", "D^½ 1 = 1/√(πx)",
      "Dᵅ sin x = sin(x + απ/2)", "Eᵅ(z) = Σ zᵏ / Γ(αk+1)", "wₖ = (−1)ᵏ C(α, k)", "D^½ D^½ x = 1", "(iω)ᵅ F(ω)", "ᶜDᵅ y = −y"],
    isomorphism: ["φ(a·b) = φ(a)·φ(b)", "ℤ₆ ≅ ℤ₂ × ℤ₃", "log(ab) = log a + log b", "ℤ₄ ≇ ℤ₂ × ℤ₂", "V ≅ ℝⁿ",
      "g^{a+b} = gᵃ gᵇ mod p", "G ≅ H", "e^{x+y} = eˣ eʸ", "ωᵏ = e^{2πik/6}", "V ≅ V**"],
    fengshui: ["lcm(10, 12) = 60", "n ≡ 6c − 5z (mod 60)", "h ↦ h + 2", "ℤ₁₂ ⊃ ⟨4⟩", "𝔽₂⁶", "v ↦ v + 111111", "4 9 2 · 3 5 7 · 8 1 6",
      "z ↦ 1 − z", "k ≡ 11 − Y (mod 9)", "12 ≡ 2 (mod 10)"],
    reuleaux: ["L = πa", "S = (π − √3)a²/2", "h(θ) + h(θ+π) = a", "L = ∫₀^π w(θ) dθ", "ρ(θ) + ρ(θ+π) = a", "2√3 + π/6 − 3 ≈ 0,9877",
      "x = e cos 3t + R cos t", "(2/√3 − 1)a", "w(θ) ≡ a", "(π − √3)/2 ≈ 0,7048"],
    "euler-characteristic": ["V − E + F = 2", "χ = 2 − 2g", "∬ K dA = 2πχ", "Σ ind = χ(M)", "1/p + 1/q > 1/2",
      "E ≤ 3V − 6", "χ(M # N) = χ(M) + χ(N) − 2", "Σ δ(v) = 4π", "χ(Sⁿ) = 1 + (−1)ⁿ", "a b a⁻¹ b⁻¹"],
    "epsilon-delta": ["∀ε > 0 ∃δ > 0", "0 < |x − a| < δ", "|f(x) − L| < ε", "δ = min(1, ε/5)", "ε/2 + ε/2 = ε",
      "∀ε ∃N ∀n ≥ N", "|aₙ − L| < ε", "sin(1/x)", "sup |fₙ − f| → 0", "lim_{x→a} f(x) = L"],
    music: ["f = 440 · 2^{k/12}", "3 : 2", "(3/2)¹² ≈ 2⁷", "1200 log₂(f₂/f₁)", "Σ aₙ sin(2π n f t)",
      "|f₁ − f₂|", "7/12 ≈ log₂(3/2)", "ℤ₁₂", "x..x..x.", "2^{1/12}"],
    probability: ["P(A|B) = P(B|A)P(A)/P(B)", "P(|X−μ| ≥ kσ) ≤ 1/k²", "X̄ₙ → μ", "√n(X̄ₙ−μ)/σ → 𝒩(0,1)", "e^{−λ}λᵏ/k!",
      "Var(X̄ₙ) = σ²/n", "P(Ω) = 1", "E[X] = Σ x p(x)", "Pólya: 1, 1, 0,34", "φ(x) = e^{−x²/2}/√(2π)"],
    statistics: ["s² = Σ(xᵢ−x̄)²/(n−1)", "x̄ ± 1,96 σ/√n", "sup |Fₙ − F| → 0", "p < 0,05", "Var(θ̂) ≥ 1/(n I(θ))",
      "b̂ = Sxy/Sxx", "L(θ) = θᵏ(1−θ)ⁿ⁻ᵏ", "2e^{−2nε²}", "BLUE", "1 − 0,95²⁰ ≈ 64%"],
    mcmc: ["α = min(1, π(y) q(x|y) / π(x) q(y|x))", "π(x) P(x→y) = π(y) P(y→x)", "πP = π", "(1/n) Σ f(Xᵢ) → E_π[f]", "ESS = n / (1 + 2 Σ ρₖ)",
      "R̂ ≈ 1", "H(q, p) = U(q) + ½|p|²", "p(θ|D) ∝ p(D|θ) p(θ)", "π(x) = e^{−E(x)} / Z", "σ / √n"],
    jerk: ["j = da/dt = d³x/dt³", "x(t) = x₀ + vt + at²/2 + jt³/6", "j = (1/m) dF/dt", "aₙ = v²κ", "jₙ = v³ dκ/ds",
      "κ(s) = s/(R Lₛ)", "x = D(10τ³ − 15τ⁴ + 6τ⁵)", "∫ j² dt → min", "x^{(6)} = 0", "F = q² ȧ / (6πε₀c³)"],
    counterintuitive: ["P(đổi thắng) = 2/3", "P(n) = 1 − 365!/((365−n)! 365ⁿ)", "E[chờ] = E[G²]/(2E[G])", "k/n ≈ 1/e", "h = 1/(2π)", "V = π, S = ∞", "1 − 1/2 + 1/3 − … = ln 2",
      "1 + 1/3 − 1/2 + … = (3/2) ln 2", "23 người, 253 cặp", "1/3 · 1/2 · 1/4"],
    "complex-numbers": ["i² = −1", "e^{iπ} + 1 = 0", "e^{iθ} = cos θ + i sin θ", "|zw| = |z||w|", "arg(zw) = arg z + arg w", "z = re^{iφ}", "zₖ = ρ^{1/n} e^{i(α+2πk)/n}", "(2+i)³ = 2+11i", "z ↦ z² + c", "Z = R + iωL + 1/(iωC)"],
    conics: ["x²/a² + y²/b² = 1", "x²/a² − y²/b² = 1", "y² = 4fx", "r = p/(1 + e cos θ)", "|PF₁| + |PF₂| = 2a", "e = c/a", "Δ = B² − 4AC", "M = E − e sin E", "S = πab", "e = sin φ / cos α"],
    moments: ["E[X] = Σ pᵢxᵢ", "Var X = E[X²] − μ²", "E(X−c)² = Var X + (μ−c)²", "P(|X−μ| ≥ kσ) ≤ 1/k²", "γ₁ = E[Z³]", "κ = E[Z⁴] ≥ 1", "M(t) = E[e^{tX}]", "ρ = Cov(X,Y)/σₓσᵧ", "Q(p) = inf{x : F(x) ≥ p}", "f(x) = 1/π(1+x²)"],
    rsa: ["c = mᵉ mod n", "m = cᵈ mod n", "ed ≡ 1 (mod φ)", "φ(pq) = (p−1)(q−1)", "a^{p−1} ≡ 1 (mod p)", "a^{φ(n)} ≡ 1 (mod n)", "gcd(a,b) = gcd(b, a mod b)", "1 = xa + yn", "65¹⁷ mod 3233 = 2790", "n = p·q"],
    complexity: ["f = O(g)", "log n ≪ n ≪ n log n ≪ n²", "⌈log₂(n+1)⌉", "log₂ n! = Θ(n log n)", "T(n) = aT(n/b) + f(n)", "n^{log_b a}", "2(n+1)Hₙ − 4n", "1 + 2 + 4 + … < 2n", "(n−1)!/2", "P ≟ NP"],
    "vector-fields": ["∇·F = ∂P/∂x + ∂Q/∂y", "curl F = ∂Q/∂x − ∂P/∂y", "∮ F·dr = ∬ curl F dA", "∯ F·n dS = ∭ ∇·F dV", "∫ ∇f·dr = f(B) − f(A)", "∇×∇f = 0", "∇·(∇×F) = 0", "r′ = F(r)", "F = −∇φ + ∇×A", "∂ρ/∂t + ∇·(ρu) = 0"],
    stress: ["σ = F/A", "σ = Eε", "t = σn", "σ₁,₂ = C ± R", "σ = −My/I", "τ = Tr/J", "σθ = pr/t", "Kₜ = 3", "σᵥₘ = √(σ₁² − σ₁σ₂ + σ₂²)", "τₓᵧ = τᵧₓ"],
    refraction: ["n₁ sin i = n₂ sin r", "sin i / sin r = v₁/v₂", "n = c/v", "λ = v/f", "k sin θ = const", "sin i꜀ = n₂/n₁", "T = √(a²+x²)/v₁ + √(b²+(d−x)²)/v₂", "D = 180° + 2i − 4r", "n(λ) ≈ A + B/λ²", "n(y) sin θ(y) = const"],
    "trig-identities": ["sin²x + cos²x = 1", "sin(α+β) = sin α cos β + cos α sin β", "cos(α−β) = cos α cos β + sin α sin β", "sin 2x = 2 sin x cos x", "cos²x = (1 + cos 2x)/2", "tan(x/2) = sin x/(1 + cos x)", "cos 3x = 4cos³x − 3cos x", "sin a + sin b = 2 sin((a+b)/2) cos((a−b)/2)", "cos(π/5) = (1+√5)/4", "a/sin A = 2R"],
    taylor: ["Pₙ(x) = Σ f⁽ᵏ⁾(a)(x−a)ᵏ/k!", "eˣ = Σ xⁿ/n!", "sin x = x − x³/3! + x⁵/5! − …", "Rₙ = f⁽ⁿ⁺¹⁾(ξ)(x−a)ⁿ⁺¹/(n+1)!", "Mⁿ/n! → 0", "ln(1+x) = x − x²/2 + x³/3 − …", "1/(1+x²) = Σ (−1)ⁿx²ⁿ", "e^(−1/x²)", "f(x) = Pₙ(x) + o((x−a)ⁿ)", "T/T₀ = 1 + θ₀²/16 + …"],
    cyclic: ["∠AMB = ½ sđ AB", "Â + Ĉ = 180°", "PA·PB = |d² − R²|", "PT² = PA·PB", "AC·BD = AB·CD + AD·BC", "S = √((s−a)(s−b)(s−c)(s−d))", "OH = OA + OB + OC", "r₉ = R/2", "a = 2R sin A", "PA = PB + PC"],
    distributions: ["P(X=k) = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ", "E[X] = np", "Var X = np(1−p)", "P(X=k) = e^(−λ)λᵏ/k!", "P(X=k) = (1−p)ᵏ⁻¹p", "E[X] = 1/p", "P(T>t) = e^(−λt)", "f(x) = e^(−(x−μ)²/2σ²)/(σ√2π)", "z = (x−μ)/σ", "68 – 95 – 99,7"],
    "conformal-maps": ["f′(z) ≠ 0", "f(z₀+h) = f(z₀)+f′(z₀)h+o(|h|)", "uₓ = vᵧ", "uᵧ = −vₓ", "det Df = |f′|²", "w = z²", "w = eᶻ", "e^(z+2πi) = eᶻ", "w = (z−1)/(z+1)", "Δ(U∘f) = |f′|²(ΔU)∘f"],
    integrals: ["∫ₐᵇ f(x) dx", "∫₀² x² dx = 8/3", "F(b) − F(a)", "∬D f dA", "dA = r dr dθ", "∭V ρ dV", "dV = r² sinφ dr dφ dθ", "∫C g ds", "∫C F·dr", "∬S F·n dS"],
    derivatives: ["f′(a) = lim Δy/Δx", "(uv)′ = u′v + uv′", "(sin x)′ = cos x", "∂f/∂x", "∂f/∂y", "∇f = (fₓ, fᵧ)", "Dᵤ f = ∇f · u", "df = fₓdx + fᵧdy", "fₓᵧ = fᵧₓ  (C²)", "(x²)′ = 2x"],
    "algebraic-structures": ["r³ = s² = e", "sr = r²s", "|D₃| = 6", "(ab)⁻¹ = b⁻¹a⁻¹", "a(b+c) = ab+ac", "|G| = [G:H] |H|", "f(ab) = f(a)f(b)", "2·3 ≡ 0 (mod 6)", "3·2 ≡ 1 (mod 5)", "1 + 1 = 0  (ℤ₂)"],
    pww: ["1 + 3 + 5 + … = n²", "1 + 2 + … + n = n(n+1)/2", "c² = a² + b²", "(a+b)² ≥ 4ab", "¼ + ¹⁄₁₆ + ¹⁄₆₄ + … = ⅓",
      "1³ + 2³ + … + n³ = (1 + … + n)²", "S = πr · r", "arctan ½ + arctan ⅓ = π/4", "3/8 ≠ 2/5", "Hãy nhìn!"],
    diffgeo: ["κ = dθ/ds", "κ = 1/r", "dT/ds = κN", "dB/ds = −τN", "K = κ₁κ₂", "κ(φ) = κ₁cos²φ + κ₂sin²φ",
      "α + β + γ − π = ∬K dA", "∬K dA = 2π(2 − 2g)", "C(ρ) = 2πρ(1 − Kρ²/6)", "360° sin λ"],
    "tidal-lock": ["ω = n", "a = (GM/d³)(2x, −y)", "F ∝ 1/d²", "a_tt ∝ 1/d³", "Γ ∝ k₂ G M² R⁵ / d⁶", "L = Iω + μ√(GMd)",
      "n² d³ = GM", "t ∝ d⁶", "87,97 / 58,65 = 3/2", "ΔT ≈ 2 ms / thế kỷ"],
    pid: ["u = Kₚ e + Kᵢ ∫e dt + K_d de/dt", "e = r − y", "ζ = K_d / 2√(m Kₚ)", "K_d Kₚ > m Kᵢ", "m y‴ + K_d y″ + Kₚ y′ + Kᵢ y = Kᵢ r",
      "Kₚ = 0,6 Kᵤ", "Tᵤ = 2π/√3", "e∞ = br / (Kₚ + b)", "ω = √(Kₚ/m)", "s³ + K_d s² + Kₚ s + Kᵢ = 0"],
    ode: ["y′ = ky", "m x″ + c x′ + k x = 0", "r² + 2ζω₀ r + ω₀² = 0", "y′ + p y = q yⁿ", "y′ = q₀ + q₁y + q₂y²",
      "T = 2π √(m/k)", "z = y^{1−n}", "e^{(α+iβ)t}", "yₙ₊₁ = yₙ + h f", "v = vₜ tanh(gt/vₜ)"],
    home: ["f(x) = a₀/2 + Σ (aₙ cos nx + bₙ sin nx)", "i² = j² = k² = ijk = −1", "∇·u = 0", "∂u/∂t = κ ∂²u/∂x²",
      "f̂(ξ) = ∫ f(t) e^{−2πiξt} dt", "1 − 1/3 + 1/5 − 1/7 + … = π/4", "Re = ρUL/μ", "v′ = q v q*", "e^{iπ} + 1 = 0", "ω = ∇ × u"],
  };
  const SLOTS = [[110, 150, -6, 36], [1080, 120, 4, 44], [960, 430, -3, 32], [150, 640, 3, 34], [1080, 790, -5, 34],
    [520, 945, 2, 30], [640, 260, -2, 30], [60, 900, -2, 26], [1330, 560, 8, 28], [700, 560, -4, 26]];
  function watermark() {
    const T = (x, y, r, s, body) => `<text x="${x}" y="${y}" font-size="${s}" transform="rotate(${r} ${x} ${y})">${body}</text>`;
    const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const sup = s => `<tspan dy="-0.45em" font-size="0.68em">${s}</tspan><tspan dy="0.45em"></tspan>`;
    const th = 35 * Math.PI / 180, cx = 430, cy = 430, R = 92;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><filter id="wm-pencil" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="warp"/>
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="wob"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="gr"/>
        <feColorMatrix in="gr" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 1.75" result="mask"/>
        <feComposite in="wob" in2="mask" operator="in"/>
      </filter></defs>
      <g class="wm-ink">
      <g fill="currentColor" font-family="'Cormorant Garamond','Crimson Pro',Georgia,'Times New Roman',serif" font-style="italic">
        ${(FORMULAS[root.dataset.wm] || FORMULAS.fourier).map((f, i) => T(...SLOTS[i], esc(f).replace(/\^\{([^}]*)\}/g, (_, x) => sup(x)))).join("\n        ")}
      </g>
      <g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <circle cx="${cx}" cy="${cy}" r="${R}"/><path d="M${cx - 130},${cy}H${cx + 130}M${cx},${cy - 130}V${cy + 130}"/>
        <path d="M${cx},${cy}L${cx + R * Math.cos(th)},${cy - R * Math.sin(th)}"/>
        <path d="M${cx + R * Math.cos(th)},${cy - R * Math.sin(th)}V${cy}" stroke-dasharray="5 5"/>
        <path d="M${cx + 30},${cy} A30,30 0 0 0 ${cx + 30 * Math.cos(th)},${cy - 30 * Math.sin(th)}"/>
        <path d="${wave(560, 700, 480, 48, 2)}"/>
        <path d="${wave(1050, 300, 400, 42, 2, sq5)}"/>
        <path d="M1050,300H1450" stroke-dasharray="3 6"/>
        <path d="${bell(1180, 980, 300, 120)}"/><path d="M1170,980H1490"/>
        <circle cx="1440" cy="880" r="62"/><circle cx="1491" cy="844" r="24"/><circle cx="1510" cy="826" r="11"/>
        <path d="M1440,880L1491,844L1510,826L1517,817"/>
        <path d="M60,300H330M80,320V120" /><path d="${wave(80, 230, 240, 60, 1.5, t => Math.exp(-t / 6) * Math.cos(t))}"/>
      </g></g></svg>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const wm = document.createElement("div"); wm.className = "math-wm"; wm.setAttribute("aria-hidden", "true"); wm.innerHTML = watermark();
    document.body.prepend(wm);
    const sw = document.createElement("div"); sw.className = "theme-switch"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Chọn giao diện");
    sw.innerHTML = THEMES.map(([k, ic, nm]) => `<button type="button" data-t="${k}" title="Giao diện ${nm}" aria-label="Giao diện ${nm}"><span class="ic" aria-hidden="true">${ic}</span><span class="nm"> ${nm}</span></button>`).join("");
    // nút chỉnh độ nhám giấy (chỉ hiện ở theme Elegant) + ô bật lên
    sw.insertAdjacentHTML("beforeend", `<button type="button" class="grain-btn" title="Độ nhám giấy" aria-label="Chỉnh độ nhám giấy" aria-expanded="false"><span class="ic" aria-hidden="true">░</span><span class="nm"> Giấy</span></button>
      <div class="grain-pop" role="dialog" aria-label="Độ nhám giấy" hidden>
        <label><span><span class="g-ic" aria-hidden="true">░</span> Độ nhám giấy</span> <output></output></label>
        <input type="range" min="0" max="200" step="5" aria-label="Độ nhám giấy">
        <div class="grain-row"><span>phẳng</span><button type="button" class="grain-reset">Mặc định</button><span>nhám</span></div>
      </div>`);
    const gb = sw.querySelector(".grain-btn"), gp = sw.querySelector(".grain-pop");
    const inline = () => gp.classList.contains("inline");
    const openPop = o => { if (inline()) return; gp.hidden = !o; gb.setAttribute("aria-expanded", String(o)); gb.classList.toggle("on", o); };
    gp.querySelector("input").addEventListener("input", e => setPaper(+e.target.value, true));
    gp.querySelector(".grain-reset").addEventListener("click", () => setPaper(100, true));
    gb.addEventListener("click", () => openPop(gp.hidden));
    document.addEventListener("pointerdown", e => { if (!inline() && !gp.hidden && !sw.contains(e.target)) openPop(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !inline() && !gp.hidden) { openPop(false); gb.focus(); } });
    addEventListener("themechange", () => openPop(false));
    sw.addEventListener("click", e => { const b = e.target.closest("button[data-t]"); if (b) set(b.dataset.t); });
    // ưu tiên: thanh trên cùng → mục lục bên trái (màn hình rộng) → nổi ở góc dưới phải (iPad dọc, điện thoại)
    const mq = matchMedia("(min-width: 981px)");
    const place = () => {
      const bar = document.querySelector(".topbar"), toc = document.querySelector(".toc");
      sw.classList.remove("in-toc", "in-bar");
      if (bar) { bar.appendChild(sw); sw.classList.add("in-bar"); }
      else if (toc && mq.matches) { toc.insertBefore(sw, toc.querySelector("h4") || toc.firstChild); sw.classList.add("in-toc"); }
      else document.body.appendChild(sw);
      // trong cột mục lục: thanh độ nhám là một dòng riêng ngay dưới cụm theme; nơi khác: ô bật lên từ nút "Giấy"
      if (sw.classList.contains("in-toc")) { gp.classList.add("inline"); gp.hidden = false; gp.removeAttribute("role"); sw.after(gp); }
      else { gp.classList.remove("inline"); gp.setAttribute("role", "dialog"); sw.appendChild(gp); openPop(false); }
    };
    // chờ các script của trang dựng xong thanh trên cùng / mục lục rồi mới gắn nút
    setTimeout(() => { place(); set(cur); setPaper(paper, false); }, 0);
    mq.addEventListener ? mq.addEventListener("change", place) : mq.addListener(place);
  });
  window.MMLTheme = { set, get: () => cur, setPaper: v => setPaper(v, true), getPaper: () => paper };
})();
