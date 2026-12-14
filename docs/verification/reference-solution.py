"""Reference solution for the mixed-logic model in tests/kernel/verification.test.ts.

An independent solver, not the kernel: SciPy's DOP853 (an 8th-order Runge-Kutta)
at rtol = atol = 1e-13. The equations are written out by hand from the GSSK
schema's definition of each edge logic, so the test checks the kernel against
the published semantics, not against itself.

The values it prints are copied into the test as REFERENCE. Re-run it to check
them (SciPy 1.18.1 printed the values in the test):

    pip install scipy
    python3 docs/verification/reference-solution.py
"""

import json

from scipy.integrate import solve_ivp


def rates(t, s):
    a, b, c, d, sink = s
    uptake = 0.6 * a / (1 + a / 5)  # limit: k*Q/(1+Q/C), C from threshold 5
    graze = 0.02 * b * c  # interaction: k*Q_origin*Q_control
    topup = max(0.0, 0.3 * (4 - c))  # subtract: max(0, k*(Q_origin - Q_control)), origin a source of 4
    mix = 0.2 * (b - d)  # reversible: k*(Q_origin - Q_target)
    share = 0.5 * d / max(a, 1e-9)  # ratio: k*Q_origin/max(Q_control, eps)
    feed = 2.0  # constant: k
    loss_a = 0.05 * a  # linear: k*Q_origin
    loss_c = 0.1 * c
    return [
        feed - uptake - loss_a,
        uptake - graze - mix,
        graze + topup - loss_c,
        mix - share,
        loss_c + share + loss_a,
    ]


times = [5, 10, 20, 40]
sol = solve_ivp(
    rates, (0, 40), [1, 2, 3, 0.5, 0], method='DOP853', rtol=1e-13, atol=1e-13, t_eval=times
)
assert sol.status == 0
print(json.dumps({t: list(sol.y[:, i]) for i, t in enumerate(times)}, indent=2))
