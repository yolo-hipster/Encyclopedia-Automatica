A molecule is more than a list of atoms: which atoms share a chemical bond helps determine its properties. A graph neural network (GNN) is a family of [neural networks](entry:neural-network) designed to learn from such relationships. It combines information about individual objects with information about how they are connected, so a prediction can depend on both the objects and their surroundings.

## Information travels along connections

A [graph](entry:graph-theory) consists of nodes (objects) and edges (connections). In a molecular graph, nodes represent atoms and edges represent bonds. Each node can have numerical features, such as an encoding of its element; edges can also carry features, such as bond type.

Many GNNs use a process called message passing. In each layer, a node receives messages based on its neighbours' current features. It combines them into a single vector of numbers, then updates its own vector. All nodes in the layer use the previous layer's values, rather than updating one another in an arbitrary order. After two such layers, information from nodes two edges away can affect a node's representation.

## A simple mathematical model

One example of a message-passing layer is

$$
h_v^{(k+1)}=\sigma\left(W_s h_v^{(k)}+W_n\sum_{u\in N(v)} h_u^{(k)}\right).
$$

Here, $h_v^{(k)}$ is the feature vector for node $v$ after layer $k$, and $N(v)$ is the set of its neighbours. The index $u$ runs through those neighbours. The matrices $W_s$ and $W_n$ are learned weights for the node itself and its neighbours, respectively. The function $\sigma$ is an activation function, which introduces nonlinearity. The sum combines neighbours without depending on their order; a node with no neighbours receives a zero sum.

Other models use means, weighted sums or more complicated message functions. This equation is an illustrative architecture, not a definition that every GNN must obey. Training adjusts the weights to reduce prediction errors, commonly using [gradient descent](entry:gradient-descent) and its variants.

## A worked example

Consider a chain of three nodes, A–B–C. Give them initial scalar features 1, 2 and 4. Set both weights in the equation to 1 and use the identity activation, which leaves its input unchanged. The first layer then gives:

- A: its own 1 plus B's 2, giving 3.
- B: its own 2 plus A's 1 and C's 4, giving 7.
- C: its own 4 plus B's 2, giving 6.

In the second layer, A becomes $3+7=10$. Changing C's initial feature would affect A at this point, even though no edge directly joins them. This is how successive layers extend the part of the graph that a node can use. Real models generally learn vectors and weights rather than using these fixed numbers.

## What predictions can a GNN make?

A node-level model might classify an individual paper in a network of citations. A link-level model might estimate whether two objects should be connected. A graph-level model combines node representations into a single representation of the entire graph, for example to predict a molecular property.

Gilmer and colleagues' 2017 work on neural message passing unified several graph-learning architectures in a common framework and applied them to quantum chemistry. The graph describes the relationships supplied to the model; the predicted properties are learned from examples rather than derived automatically from chemical laws.

## Limits and misconceptions

Adding layers does not guarantee better predictions. Repeated mixing can make node features too similar to distinguish them, a problem known as over-smoothing. A model may also struggle to carry information across narrow connections between distant parts of a graph.

Message passing does not make every possible graph distinguishable. For example, with identical starting features and the simple sum-based update above, two regular graphs with the same number of nodes and the same degree produce identical node vectors at every layer, even if their connections differ. Here, degree means the number of neighbours. A graph-level sum cannot distinguish such graphs. Xu and colleagues formally studied this expressive-power limitation in relation to the Weisfeiler–Lehman [graph isomorphism](entry:graph-isomorphism) test.

GNNs are useful when relationships contain predictive information. They do not establish causation from a connection, nor do they guarantee that a learned prediction will hold for unfamiliar graphs.
