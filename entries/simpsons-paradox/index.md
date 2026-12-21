A new treatment can beat the old one among patients with a mild illness, beat it again among patients with a severe illness, and still lose when all the patients are counted together. This is Simpson's paradox, also called association reversal: a trend that appears in every group of a data set disappears or reverses when the groups are combined. Nothing is wrong with the arithmetic: the groups differ in size and make-up. The effect is a standing warning that an overall figure, such as the headline number from a study, can point the wrong way.

## A table that flips

Made-up results for 440 patients, 220 on each treatment, split by how ill they were at the start:

| | New treatment | Old treatment |
|---|---|---|
| Mild illness | 18 of 20 recover (90%) | 160 of 200 recover (80%) |
| Severe illness | 120 of 200 recover (60%) | 10 of 20 recover (50%) |
| **All patients** | **138 of 220 recover (62.7%)** | **170 of 220 recover (77.3%)** |

In each group the new treatment does 10 percentage points better; in the total it does about 15 points worse.

## How the reversal arises

An overall recovery rate is an average of the group rates, weighted by how many of the treatment's patients fall in each group:

$$P(R \mid T) = P(R \mid T, \text{mild})\,P(\text{mild} \mid T) + P(R \mid T, \text{severe})\,P(\text{severe} \mid T)$$

Here $P(R \mid T)$ is the chance of recovery for a patient on treatment $T$, $P(R \mid T, \text{mild})$ is the same chance among mild cases only, and $P(\text{mild} \mid T)$ is the share of that treatment's patients who were mild cases. For the new treatment this gives $0.9 \times \tfrac{20}{220} + 0.6 \times \tfrac{200}{220} \approx 0.627$. For the old one it gives $0.8 \times \tfrac{200}{220} + 0.5 \times \tfrac{20}{220} \approx 0.773$.

Two things have to happen together. A third factor, here severity, must strongly affect the outcome, and it must be spread unevenly between the things being compared: most of the new treatment's patients were severe cases, most of the old treatment's were mild. The overall comparison then mostly measures who got which treatment, not how well each one works. Statisticians call such a factor a [confounder](entry:confounding).

If both treatments had the same share of severe patients, the reversal could not happen. Random assignment, the method behind [randomised controlled trials](entry:randomized-controlled-trial), is designed to give the groups similar mixes for exactly this reason. Try it in the demo above: the group rates stay fixed while the sliders change each treatment's mix.

## History

Karl Pearson in 1899 and George Udny Yule in 1903 were the first to point out the effect. In 1951 the statistician Edward H. Simpson gave a short example with a pack of cards. Sorted into dirty and clean cards, red cards were more often plain (non-picture) cards in each pile, yet in the whole pack there was no link between colour and picture: the sensible answer there is the combined one. He then relabelled the same numbers as a treatment, the patient's sex and survival. Now the treatment helped both men and women, and he argued it could hardly be called useless because the combined table showed no effect. Identical counts called for opposite readings. His paper led to the effect being named after him.

## The Berkeley admissions case

The best-known real case is graduate admissions at the University of California, Berkeley, in autumn 1973, analysed by Bickel, Hammel and O'Connell in *Science* in 1975. In the six largest departments, 2,691 men applied and 44.5% were admitted, while 1,835 women applied and 30.4% were admitted. That looks like strong bias against women.

Department by department, the picture changes. In department A, 62% of the men and 82% of the women were admitted; in department F, 6% of the men and 7% of the women. Women had the higher rate in four of the six departments, and the gaps the other way were small. The difference lay in where people applied. Over half of the men applied to departments A and B, which admitted more than 60% of their applicants. Most women applied to departments C to F, which admitted far fewer applicants of either sex. Bickel and his colleagues found that, once departments were taken into account, there was a small but statistically significant bias in favour of women. They put the overall gap down to women applying to more crowded fields, a pattern they traced to earlier schooling and upbringing rather than to the admissions committees.

## Which table to trust

The split table is not always the right one. The computer scientist Judea Pearl argues that the data alone cannot settle it; the answer depends on the causal story behind them, the subject of [causal inference](entry:causal-inference). If the third factor was fixed before the treatment and influenced who received it, like illness severity or an applicant's choice of department, compare within the groups.

If the third factor is itself a result of the treatment, splitting by it can hide part of the effect. A standard example, from a 1976 paper by Hesslow, is birth control pills, which raise the risk of a blood clot but also prevent pregnancy, itself a cause of clots. Splitting the data by pregnancy would hide that second route, so the net effect of the pills is read from the combined data.

## What to ask about a headline number

Full reversals are uncommon: simulations of randomly generated tables suggest they turn up in at most about 3 cases in 100. But when one happens, the overall figure can mislead badly. Before trusting one overall comparison, ask:

- **Which groups** make up the total, and how big is each?
- **What else differs** between the things being compared, such as age, severity or the department applied to?
- **Was the split made on something** fixed before the treatment, or on something the treatment could have changed?
- **Who decided** who got what? Random assignment makes a hidden mix much less likely than choices by doctors, patients or applicants.
