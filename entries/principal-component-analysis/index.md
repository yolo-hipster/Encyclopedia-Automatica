Picture a cloud of points shaped like a flattened rugby ball. Three coordinates describe each point, but most of the spread runs along the ball's long axis, a little along its width and almost none through its thickness. **Principal component analysis** (PCA) finds those axes automatically for data with any number of measurements. It rotates the data onto new axes, called **principal components**, ordered from greatest spread to least, so that the first few give a compact summary that loses as little variation as possible. It is one of the oldest tools for [dimensionality reduction](entry:dimensionality-reduction).

## How it works

Start with a table of $n$ observations (rows) and $p$ numerical variables (columns).

1. **Centre** each column by subtracting its mean,. Optionally also divide each column by its standard deviation (see below).
2. **Compute the covariance matrix** $C$, a $p \times p$ table whose entry in row $j$, column $k$ is the sum of the products of centred columns $j$ and $k$, divided by $n-1$. Its diagonal holds each variable's variance, a measure of spread.
3. **Find the eigenvectors and eigenvalues** of $C$: the unit vectors $u$ and numbers $\lambda$ with $Cu = \lambda u$, that is, the directions that $C$ only stretches, and by how much. Sort them from the largest eigenvalue to the smallest.
4. **Project** each centred observation $x$ onto the first $k$ eigenvectors. Its new coordinates, the **scores**, are the dot products $z_i = x \cdot u_i$.

The first eigenvector $u_1$ is the unit direction along which the projected data have the largest possible variance, and its eigenvalue $\lambda_1$ is that variance. The second is the direction of largest variance among those perpendicular to the first, and so on. The components are uncorrelated with each other, and their variances add up to the total variance of the original variables. In practice the same answer is usually computed with the singular value decomposition of the centred data matrix, which gives the same components without forming $C$ explicitly.

## A worked example

Take four points that are already centred: $(2,1)$, $(1,2)$, $(-2,-1)$ and $(-1,-2)$. The sums of squares are 10 for each coordinate and the sum of products $xy$ is 8, so dividing by $n-1=3$ gives

$$
C = \frac{1}{3}\begin{pmatrix} 10 & 8 \\ 8 & 10 \end{pmatrix}.
$$

Its eigenvectors are $u_1 = (1,1)/\sqrt{2}$, the diagonal, with eigenvalue $6$, and $u_2 = (1,-1)/\sqrt{2}$, across the diagonal, with eigenvalue $2/3$. The total variance is $10/3 + 10/3 = 20/3$, so the first component carries $6 \div (20/3) = 90\%$ of it. The scores on $u_1$ are $3/\sqrt{2}$ for the first two points and $-3/\sqrt{2}$ for the last two: one number per point keeps most of what two did, losing only the small wobble across the diagonal.

## Choosing its parameters

**How many components to keep.** A common rule keeps enough components to reach a chosen share of the total variance; Jolliffe and Cadima call 70% a common but subjective cut-off. Too few throws away real structure; too many keeps noise and saves little space.

**Whether to standardise.** Covariance-based PCA depends on units. Record a length in millimetres instead of metres and its variance grows a millionfold, so it dominates the first component. Dividing every column by its standard deviation, which amounts to using the correlation matrix, puts all variables on an equal footing and makes the result unchanged by such rescaling.

## Guarantees and cost

Unlike methods that start from a random guess, PCA's answer is fixed by the data: the principal directions are unique when the eigenvalues are distinct, apart from the sign of each component, which is arbitrary. How they are computed is a separate matter, since numerical eigenvalue and singular-value routines work iteratively. Two descriptions of it agree. One looks for the line or plane that comes closest to the points, minimising the sum of squared perpendicular distances, the approach of Karl Pearson's 1901 paper. The other looks for the direction of maximum variance, as in the steps above. Because each point's squared distance from the centre splits into a part along the line and a part off it, maximising the first minimises the second. More generally, the first $k$ components give the best $k$-dimensional approximation of the centred data in the least-squares sense. Try it in the demo above.

Forming the covariance matrix takes time proportional to $np^2$, and a full eigendecomposition of a $p \times p$ matrix takes time proportional to $p^3$; when $p$ is large, methods that compute only the leading components are used.

## Weaknesses and variants

PCA only finds straight axes. Shlens gives the example of a person riding a Ferris wheel: one angle describes the motion, but no single straight line does, so PCA cannot recover it. Nonlinear methods, including [autoencoders](entry:autoencoder), address such cases. PCA also assumes that the directions of large variance are the interesting ones, an assumption Shlens calls strong and sometimes incorrect: a low-variance direction can matter most for a later prediction.

Each component is usually a mix of every variable, which makes components hard to interpret when there are many; sparse PCA forces many weights to zero. Because it uses squared distances, a few outliers can swing the axes; robust PCA variants resist them.

## Where it shows up

In a palaeontology example in Jolliffe and Cadima's review, nine measurements on 88 fossil teeth reduce to two components that explain 78.8% and 16.7% of the variation, the first reflecting overall size and the second shape. Atmospheric scientists use the same method, under the name empirical orthogonal functions, to find recurring patterns in pressure maps. In 2008 Novembre and colleagues applied PCA to about 197,000 genetic markers from 1,387 Europeans; the plot of the first two components closely resembled a map of Europe, and it could often place a person's origin to within a few hundred kilometres. In 1991 Turk and Pentland's "eigenfaces" represented face images by their principal components for face recognition.

## History

The earliest work is traced to Pearson's 1901 paper on lines and planes of closest fit and to Harold Hotelling's 1933 paper on principal components. Practical use grew once electronic computers made the calculations routine. PCA remains a standard first step for exploring data, for [feature engineering](entry:feature-engineering) and for taming the [curse of dimensionality](entry:curse-of-dimensionality).
