Before electronic calculators, people who multiplied long numbers looked up their [logarithms](entry:logarithm) in printed tables. In 1881 Simon Newcomb noticed that the first pages of these books wore out much faster than the last, and the first pages hold the numbers that begin with 1. Benford's law, also called the first-digit law, describes the pattern behind the grime: in many collections of real-world figures, such as the market values of companies or the amounts a business pays its suppliers, about 30% of the numbers start with the digit 1 and fewer than 5% start with 9. Auditors use it to spot figures that may have been made up, but only on the right kind of data.

## The rule

The leading digit of a number is its first non-zero digit: 1 for 1,492, 3 for 0.037. Benford's law says that the share of numbers whose leading digit is $d$ is

$$P(d) = \log_{10}\left(1 + \frac{1}{d}\right),$$

where $d$ is a digit from 1 to 9 and $\log_{10}$ is the logarithm to base 10. The shares fall steadily:

| Leading digit | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Share | 30.1% | 17.6% | 12.5% | 9.7% | 7.9% | 6.7% | 5.8% | 5.1% | 4.6% |

If leading digits were equally likely, each would have a share of about 11%. The law also covers later digits, but the effect fades fast: a second digit of 0 has a share of about 12.0% against 8.5% for 9, and from the third digit on the shares are almost even.

## Why small digits win

Picture money in a savings account growing by the same percentage every year. To go from 1,000 to 2,000, it has to double; to go from 9,000 to 10,000, it needs to grow by only about 11%. So it spends far longer with a leading 1 than with a leading 9, and the same happens again above 10,000.

On a logarithmic scale, where each step from 1 to 10 to 100 takes the same distance, the numbers starting with 1 take up the stretch from $\log_{10} 1 = 0$ to $\log_{10} 2 \approx 0.301$, or 30.1% of each tenfold step. The numbers starting with 9 take up only the last 4.6%. If data are spread evenly on that scale, the formula follows. Newcomb put it this way in 1881: all fractional parts of the logarithms are equally likely.

The picture has limits: not all data grow, and being spread evenly on a log scale is an assumption, not a law of nature. No simple argument yet explains why so many unrelated data sets come close.

## An example

Take the first 100 powers of 2: 2, 4, 8, 16, 32 and so on up to $2^{100}$, a number with 31 digits. Of these, 30 start with 1, 17 with 2, 13 with 3, 10 with 4, 7 with 5, 7 with 6, 6 with 7, 5 with 8 and 5 with 9. That is almost exactly the table above. Mathematicians have proved that the powers of 2 follow Benford's law exactly in the long run, as do the factorials and the Fibonacci numbers. The plain counting numbers 1, 2, 3, … do not, and neither do the primes. Numbers made by multiplying several independent random numbers together also come closer to the law the more factors there are. The demo above compares these cases with data that do not fit.

## Which data follow it

The law tends to fit figures that measure the sizes of similar things and have no built-in maximum or minimum: the market values of companies, figures on tax returns, payments to suppliers. It also has a tidy property called [scale invariance](entry:scale-invariance). If a set of prices follows the law in dollars, it still follows it after conversion to euros or yen. Benford's law is the only distribution of digits with that property.

Many data sets do not fit:

- **Assigned numbers**, such as Social Security numbers, zip codes or bank account numbers, are labels chosen by a scheme, not measurements.
- **Data with a built-in minimum or maximum**, such as hourly wage rates, or retirement contributions that are tax-deductible only up to a fixed limit.
- **Measurements bunched around a typical value**, such as adult heights, whose leading digits depend on where the bunch sits.

A common rule of thumb says data must span several orders of magnitude, from tens to tens of thousands, say. Mathematicians Arno Berger and Theodore Hill point out that this is neither necessary nor enough: some narrow data sets fit exactly, and some wide, smooth ones do not.

The law turns up in pure mathematics too. Jeffrey Lagarias and K. Soundararajan proved in 2006 that, for most starting numbers, the values a [Collatz](entry:collatz-conjecture) sequence passes through come close to it.

## History

Newcomb, a Canadian-American astronomer and mathematician, set out the rule, including the shares for the second digit, in a two-page note in the *American Journal of Mathematics*. In 1938 Frank Benford, a physicist at the General Electric research laboratories, was struck by the same worn tables and backed the rule with data: 20 lists with 20,229 numbers in total, drawn from geographic, scientific and demographic sources and from every number in one issue of *Reader's Digest*. The law now carries Benford's name, somewhat unfairly to Newcomb.

## Checking figures

People who invent numbers rarely reproduce Benford's law, because human choices are not random. In a 1999 article for accountants, Mark Nigrini described digit tests as a quick, high-level check on large sets of figures. One example is an Arizona case, decided in 1993, in which a manager in the State Treasurer's office was convicted of trying to defraud the state of nearly \$2 million through 23 checks. Most of the amounts were just under \$100,000, and more than 90% of them began with 7, 8 or 9: almost the opposite of Benford's law.

A mismatch is a reason to look closer, not proof of fraud. In another of Nigrini's examples, the amount \$24.50 turned up far too often in a company's travel claims. The cause was a rule requiring a voucher for claims of \$25 or more, not theft. Data that were never expected to fit, like the kinds listed above, will fail the test honestly. Elections are a warning case: a 2011 study of real and simulated vote counts found that Benford tests flagged fraud about as reliably as tossing a coin.
