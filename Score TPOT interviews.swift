import Foundation
import NaturalLanguage

// Run with: swift 'Score TPOT interviews.swift' 'TPOT persona interviews.tsv'
let anchorSets = [
    [
        "I would not join or come back during the first month.",
        "I might look once, but I am unlikely to return in the first month.",
        "I am unsure if I would join or return in the first month.",
        "I would probably join and make another visit in the first month.",
        "I would definitely join and come back regularly in the first month."
    ],
    [
        "I would pass on the invitation.",
        "I might check it out once, but I doubt I would visit again.",
        "I could see myself trying it, but I do not know if I would go back.",
        "I would give it a try and expect to visit again soon.",
        "I would sign up now and make it a regular stop."
    ],
    [
        "I have no interest in becoming a member.",
        "I would consider joining, but I would probably stop after my first visit.",
        "I would need to see what it is like before I decide to return.",
        "I think I would join and come back a few times.",
        "I would join right away and visit several times over the next few weeks."
    ],
    [
        "I would skip the server altogether.",
        "I may join briefly, but I do not expect to use it again this month.",
        "It is about as likely that I will return as that I will lose interest.",
        "I am fairly sure I would join and use it more than once this month.",
        "I would join and plan to use it every week this month."
    ],
    [
        "I can rule out joining this community.",
        "There is a small chance I would take a look and a smaller chance I would stay.",
        "I am on the fence about joining and returning.",
        "There is a good chance I would join and visit several times this month.",
        "I would happily join and keep visiting throughout the month."
    ],
    [
        "I would decline and spend my time elsewhere.",
        "I may accept the invite out of curiosity, but I would likely drop it.",
        "I would try it if I had time, and repeat visits could go either way.",
        "I would accept the invite and most likely check in again.",
        "I would accept the invite and set aside time to come back often."
    ]
]

guard CommandLine.arguments.count == 2 else {
    fatalError("Pass the path to TPOT persona interviews.tsv.")
}
guard let embedding = NLEmbedding.sentenceEmbedding(for: .english) else {
    fatalError("The macOS English sentence embedding is unavailable.")
}

func normalizedVector(_ text: String) -> [Double] {
    guard let vector = embedding.vector(for: text) else {
        fatalError("Could not embed a survey response or anchor.")
    }
    let norm = sqrt(vector.reduce(0) { $0 + $1 * $1 })
    precondition(norm > 0, "The embedding must have a positive norm.")
    return vector.map { $0 / norm }
}

func ratingDistribution(for response: [Double], anchors: [[Double]]) -> [Double] {
    let similarities = anchors.map { anchor in
        zip(response, anchor).reduce(0) { $0 + $1.0 * $1.1 }
    }
    let minimum = similarities.min()!
    let shifted = similarities.map { $0 - minimum }
    let total = shifted.reduce(0, +)
    precondition(total > 0, "The anchor similarities must vary.")
    return shifted.map { $0 / total }
}

func expectedRating(_ probabilities: [Double]) -> Double {
    probabilities.enumerated().reduce(0) { $0 + Double($1.offset + 1) * $1.element }
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let rows = try String(contentsOf: inputURL, encoding: .utf8).split(whereSeparator: \.isNewline)
let interviews = rows.dropFirst().map { $0.split(separator: "\t", omittingEmptySubsequences: false) }
precondition(interviews.count == 20 && Set(interviews.map { $0[0] }).count == 20)
precondition(interviews.allSatisfy { $0.count == 14 && $0[9...11].allSatisfy { !$0.isEmpty } })
let anchorVectors = anchorSets.map { $0.map(normalizedVector) }

print("English sentence embedding dimensions: \(embedding.dimension)")
print("Concept\tIntent mean\tDistribution for scores 1 to 5\tRange of anchor-set means")
for (concept, column) in zip(["A: Shared rooms", "B: Topic rooms", "C: Activities"], 9...11) {
    let responseVectors = interviews.map { normalizedVector(String($0[column])) }
    let distributions = anchorVectors.map { anchors in
        responseVectors.map { ratingDistribution(for: $0, anchors: anchors) }
    }
    let allDistributions = distributions.flatMap { $0 }
    let average = (0..<5).map { rating in
        allDistributions.map { $0[rating] }.reduce(0, +) / Double(allDistributions.count)
    }
    precondition(abs(average.reduce(0, +) - 1) < 1e-12)
    let anchorMeans = distributions.map { set in
        set.map(expectedRating).reduce(0, +) / Double(set.count)
    }
    let scores = average.map { String(format: "%.1f%%", $0 * 100) }.joined(separator: ", ")
    let mean = String(format: "%.3f", expectedRating(average))
    let range = String(format: "%.3f to %.3f", anchorMeans.min()!, anchorMeans.max()!)
    print("\(concept)\t\(mean)\t\(scores)\t\(range)")
}
