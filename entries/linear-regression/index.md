Plot the heights and weights of ten students and the dots form a rough upward band: taller students tend to weigh more, but no single rule fits everyone exactly. **Linear regression** draws the straight line through such a band that predicts one quantity from another as well as possible, and then uses that line to make predictions and to measure how strongly the two are related. It is one of the oldest methods in statistics and a basic model in [supervised learning](entry:supervised-learning), where a program learns to predict a number from examples.

## How it works

The model says that a response $y$ (weight, say) is a straight-line function of a predictor $x$ (height) plus an error:

$$
y = \beta_0 + \beta_1 x + \varepsilon .
$$

Here $\beta_0$ is the intercept (the line's height at $x = 0$), $\beta_1$ is the slope (the average change in $y$ when $x$ grows by one unit), and $\varepsilon$ is everything the line leaves out, such as noise and other influences.

The coefficients are estimated by **ordinary least squares**. For any candidate line, each data point has a residual, the vertical gap between the observed $y_i$ and the line's prediction $\hat y_i$, not the perpendicular distance that [principal component analysis](entry:principal-component-analysis) uses. Least squares picks the line that makes the sum of the squared residuals as small as possible. The residuals are squared because plain residuals above and below the line would cancel out when added. The minimum has a closed form:

$$
b_1 = \frac{\sum_i (x_i - \bar x)(y_i - \bar y)}{\sum_i (x_i - \bar x)^2}, \qquad b_0 = \bar y - b_1 \bar x ,
$$

where $\bar x$ and $\bar y$ are the averages of the data, and $b_0$, $b_1$ are the estimates of $\beta_0$, $\beta_1$. The second formula means the fitted line always passes through the point of averages $(\bar x, \bar y)$.

With several predictors there is one slope per predictor. Writing the data as a matrix $X$ (one row per observation, one column per predictor plus a column of ones) and a vector $y$, the estimates are $b = (X^\top X)^{-1} X^\top y$. Because this is a formula rather than a search, the answer can be computed directly, without the step-by-step improvement of [gradient descent](entry:gradient-descent).

## A worked example

Take four points: $(1, 2)$, $(2, 3)$, $(3, 5)$ and $(4, 6)$. The averages are $\bar x = 2.5$ and $\bar y = 4$, so the deviations are $-1.5, -0.5, 0.5, 1.5$ for $x$ and $-2, -1, 1, 2$ for $y$. Their products sum to $7$ and the squared $x$ deviations to $5$, so the slope is $b_1 = 7/5 = 1.4$ and the intercept is $b_0 = 4 - 1.4 \times 2.5 = 0.5$.

The fitted line $\hat y = 0.5 + 1.4x$ predicts $1.9, 3.3, 4.7, 6.1$. The residuals are $0.1, -0.3, 0.3, -0.1$, and their squares add up to $0.2$. Another reasonable-looking line through the same point of averages, $\hat y = 1.5 + x$, leaves residuals of $\pm 0.5$ and a sum of squares of $1.0$, five times larger. No other straight line does better than $0.2$. Try it in the demo above: each residual is drawn as a square, and the best line makes their total area as small as it can be.

## Why least squares

Least squares owes its popularity to easy computation and to the **Gauss–Markov theorem**. Suppose that, for any given values of the predictors, the errors average zero, all have the same spread, and are uncorrelated with each other. Then, among all estimators that are unbiased (right on average) and are linear combinations of the observed $y$ values, the least-squares estimates have the smallest variance. Statisticians summarise this by saying that least squares is BLUE, the best linear unbiased estimator.

## Common misconceptions

**"Linear" means linear in the coefficients, not a straight line.** A model such as $y = \beta_0 + \beta_1 x + \beta_2 x^2$ traces a curve, but it is still linear regression, because the prediction is a weighted sum of known quantities ($1$, $x$, $x^2$) with unknown weights. Adding such terms can capture curvature, and it is also an easy way to [overfit](entry:overfitting).

**A good summary does not mean a good fit.** In 1973 the statistician Frank Anscombe published four small data sets of eleven points each that share, to two decimal places, the same least-squares line, $\hat y = 3 + 0.5x$, and the same correlation, about $0.82$. Plotted, they look nothing alike: one is a reasonable straight-line cloud, one is a smooth curve, one is a perfect line spoiled by a single stray point, and in one every point but one sits at the same $x$. Only a graph tells them apart.

**Outliers pull hard.** Because residuals are squared, a point twice as far from the line counts four times as much, so a single unusual point can tilt the whole line. Analysts look for such influential points rather than quietly deleting them.

**A slope is not a cause.** Regression measures association. A hidden third factor, a lurking variable, can make two quantities move together without either affecting the other. Predictions far outside the range of $x$ values in the data, called extrapolation, are also unreliable, because nothing in the data shows whether the straight-line pattern continues there.

## History

Adrien-Marie Legendre published the method of least squares in 1805, in an appendix to a book on calculating the orbits of comets, describing it as making the sum of the squares of the errors a minimum. In 1809 Carl Friedrich Gauss wrote that he had used the same principle since 1795, which started a dispute over who deserved the credit.

The word "regression" came later, from heredity. In 1875 Francis Galton had friends grow sweet peas from seeds of known weight and found that unusually large or small seeds produced less extreme offspring. In his 1886 paper on human height, based on 930 adult children and 205 sets of parents, he reported that a child's deviation from average height was on average two-thirds of the parents' deviation, and called this "regression towards mediocrity". The name, now understood as [regression to the mean](entry:regression-to-the-mean), stuck to the line-fitting method itself. Karl Pearson gave the first rigorous mathematical treatment of correlation and regression in 1896.

Linear regression remains the reference point for more flexible models: [logistic regression](entry:logistic-regression) adapts it to yes-or-no outcomes, [regularization](entry:regularization) methods add a penalty to the sum of squares, and a single [artificial neuron](entry:artificial-neuron) with no [activation function](entry:activation-function) computes exactly the same weighted sum.
