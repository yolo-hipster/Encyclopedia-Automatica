K-means is one of the simplest and most widely used ways to find [clustering](entry:clustering) in data that nobody has labelled. The number of clusters, k, is chosen first; the algorithm then finds k centres and assigns every point to the nearest one. The method drives a quantity that measures the total squared distance between points and their centres.

## How it works

1. **Start:** place k centres somewhere, for example on k randomly chosen data points.
2. **Assign:** give every point to its nearest centre.
3. **Update:** move each centre to the average position of the points assigned to it.
4. Repeat steps 2 and 3 until nothing changes.

```mermaid
flowchart TD
  S["Start: place k centres"] --> A["Assign each point to its nearest centre"]
  A --> U["Move each centre to the mean of its points"]
  U --> C{"Did anything change?"}
  C -- yes --> A
  C -- no --> D["Done: k clusters"]
```

The algorithm minimises

$$J = \sum_{j=1}^{k} \sum_{x \in C_j} \lVert x - \mu_j \rVert^2$$

$J$ is the sum of squared distances between each point and its centre. Here $C_j$ is the set of points assigned to cluster $j$, $x$ is a point of $C_j$, and $\mu_j$ is the centre of cluster $j$; $\lVert \cdot \rVert$ is the Euclidean norm, which measures a distance. Each assignment step moves every point to its nearest centre, so it never increases $J$, and each update step moves a centre to the mean of its points, which never increases the sum of squared distances within that cluster. A round therefore leaves $J$ the same or lower, and since there are finitely many ways to assign the points, the algorithm always stops; when a round changes nothing, the algorithm is done. The rounds can be stepped through in the demo above.

The method is usually credited to Stuart Lloyd, who described it at Bell Labs in 1957 for quantising signals, though his report wasn't published until 1982. James MacQueen gave it the name "k-means" in 1967.

## A worked example

Six points on a line, with coordinates 1, 2, 3, 7, 8 and 9, and k = 2. Start with centres at 1 and 9. Assigning gives the points 1, 2 and 3 to the centre at 1, and the points 7, 8 and 9 to the centre at 9. The update then moves the centres to the means: $\mu_1 = (1+2+3)/3 = 2$ and $\mu_2 = (7+8+9)/3 = 8$.

After the update the points still sit nearer to their own centre, so the next round assigns exactly the same points and the centres do not move: the algorithm has converged. At this fixed point $J$ is the sum of squared distances from each point to its centre: $(1-2)^2 + (2-2)^2 + (3-2)^2 + (7-8)^2 + (8-8)^2 + (9-8)^2$, which is 4.

## Choosing the number of clusters

The number of clusters k has to be picked, and there is no universal answer: the algorithm will find five clusters in data that has two. At the extreme k = 1 there is one centre, at the overall mean of all points, and $J$ is the total sum of squared deviations from that mean. At k = n every point gets its own centre, so $J = 0$; the best clustering is then degenerate, and the error alone cannot choose k. Heuristics such as the elbow of the error curve or the silhouette score offer hints about a good k, but no heuristic gives a universal answer. The elbow method is a visual heuristic with no theoretical support (Schubert 2023). The silhouette, introduced by Rousseeuw (1987), is a graphical display whose average width can be used to select an appropriate number of clusters.

## Cost

One round costs about $n \times k$ distance computations, where n is the number of points: each point is compared with the k centres. In practice the number of rounds is usually small, but the worst case is exponential. Vattani showed that k-means needs $2^{\Omega(n)}$ iterations even in the plane, and the best known upper bound is $O(n^{kd})$, where d is the dimension. Finding the exact best clustering is NP-hard, even with just two clusters (Arthur and Vassilvitskii). Seeding the centres with k-means++ gives an O(log k)-competitive result in expectation (Arthur and Vassilvitskii).

## Weaknesses

- The method finds a local optimum, not the best one. Different starting centres can give different results. In practice it is run several times and the best result is kept (Arthur and Vassilvitskii note this standard practice), or started with k-means++, which spreads the initial centres out by choosing starting points with probability proportional to their contribution to the objective.
- The method assumes roughly spherical, similarly sized clusters. Because it uses straight-line distance to a centre, it splits long, curved or nested shapes badly. The demo can draw two concentric rings.
- Scale matters. A feature measured in metres and one in millimetres get very different weight, so data is usually standardised first.

## Where it's used

Colour quantisation, the reduction of an image to k colours, is a use of the method (Celebi 2011). Customer segmentation is another use. Compressing vectors in [embedding](entry:embedding) search systems is a third: k-means trains the codebooks of product quantisation, which compress vector embeddings (Krippner 2024). The method is also a quick first look at the structure of almost any dataset, and a form of [unsupervised learning](entry:unsupervised-learning).
