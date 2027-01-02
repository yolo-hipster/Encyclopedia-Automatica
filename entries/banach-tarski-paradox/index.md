In 1924, Stefan Banach and Alfred Tarski proved something that sounds like a magic trick. Take a solid ball, divide it into finitely many sets of points, and move those sets using rotations and translations. They can be put together to form **two disjoint solid balls**, each congruent to the original.

## The exact statement

Two sets are **equidecomposable** if each can be partitioned into the same finite number of pairwise disjoint pieces, with a rigid motion carrying each piece of the first partition onto the corresponding piece of the second. A rigid motion preserves distances. The classical theorem says that a closed solid ball in $\mathbb{R}^3$ is equidecomposable with the union of two disjoint copies of itself. Raphael Robinson showed in 1947 that five pieces are necessary and sufficient for this solid-ball decomposition.

Banach and Tarski also proved a stronger result: any two bounded sets in $\mathbb{R}^3$ with nonempty interiors are equidecomposable. Each set must contain an open ball, but they can have different volumes or shapes.

## What a "piece" means here

The pieces are arbitrary sets of points. At least one piece must be non-measurable in the sense of [Lebesgue measure](entry:measure-theory), the standard mathematical extension of volume. If every piece were measurable, each would keep its volume under its rigid motion. Summing the volumes of the disjoint pieces before and after the rearrangement would give the same total, yet the two balls together have twice the original volume.

The usual construction uses the [axiom of choice](entry:axiom-of-choice) to select points from families of sets. The full axiom is stronger than what is known to suffice. In 1991, Janusz Pawlikowski showed that Zermelo–Fraenkel set theory (ZF) together with the Hahn–Banach theorem already implies the ball duplication.

## How the proof uses rotations

A **group** of motions has an identity motion and contains every composition and inverse of its motions. In three dimensions, suitable rotations about two axes through the same center generate a **free group on two generators**. This means no nonempty sequence of these rotations and their inverses gives the identity once all adjacent inverse pairs have been cancelled. The group itself can be split and rearranged using its group operation into two copies.

The **orbit** of a point is the set of points it can reach under these motions. Choosing one point from each orbit lets the proof use the group rearrangement on points that are fixed only by the identity. A nonidentity rotation can fix points on its axis, so some points need separate treatment. The center of the solid ball also needs separate treatment. The 1914 [Hausdorff paradox](entry:hausdorff-paradox) gave an earlier decomposition of the sphere's surface with a countable set of points left out.

## Why a disk cannot be doubled

Plane rotations can depend on their order. Starting at $(0,0)$, rotate 90° counterclockwise about the origin, then 90° counterclockwise about $(1,0)$. The result is $(1,-1)$. Doing the same two rotations in reverse order gives $(1,1)$.

The obstruction to doubling is area. In 1923, Banach showed that ordinary area extends to all bounded planar point sets in a way that is invariant under rigid motions and adds across finitely many disjoint pieces. Such an area assigns the same total before and after a finite rearrangement, which rules out doubling a disk. Rearrangements that preserve area are possible: in 1990, Miklós Laczkovich proved that a disk can be rearranged into a square of the same area by finitely many pieces moved only by translations.

## What it tells us

The theorem concerns sets of points and the mathematical rules for measuring them. The pieces in the solid-ball decomposition do not behave like chunks of material that can be cut and reassembled.
