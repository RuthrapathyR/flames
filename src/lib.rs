use std::collections::LinkedList;

/// Matches names without regard to case, then applies the original elimination rules.
/// A zero count has no defined result in the original script.
pub fn calculate(first: &str, second: &str) -> Option<(&'static str, char, usize)> {
    let mut remaining_first: Vec<char> = first.chars().flat_map(char::to_lowercase).collect();
    let mut remaining_second = 0;
    for character in second.chars().flat_map(char::to_lowercase) {
        if let Some(position) = remaining_first.iter().position(|&c| c == character) {
            remaining_first.remove(position);
        } else {
            remaining_second += 1;
        }
    }
    let count = remaining_first.len() + remaining_second;
    if count == 0 {
        return None;
    }
    let mut letters: LinkedList<char> = ['F', 'L', 'A', 'M', 'E', 'S'].into_iter().collect();
    while letters.len() > 1 {
        for _ in 0..count - 1 {
            if let Some(letter) = letters.pop_front() {
                letters.push_back(letter);
            }
        }
        letters.pop_front();
    }
    let letter = *letters.front().expect("one letter remains");
    let result = match letter {
        'F' => "Friends",
        'L' => "Love",
        'A' => "Affection",
        'M' => "Marriage",
        'E' => "Enemy",
        'S' => "Soulmate",
        _ => unreachable!(),
    };
    Some((result, letter, count))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn zero_remaining_is_handled() {
        assert_eq!(calculate("same", "same"), None);
    }
    #[test]
    fn matching_is_case_insensitive() {
        assert_eq!(calculate("A", "a"), None);
        assert_eq!(calculate("Alice", "BOB"), calculate("alice", "bob"));
        assert_eq!(calculate("É", "é"), None);
    }
    #[test]
    fn repeated_characters_cancel_once() {
        assert_eq!(calculate("aab", "ab").unwrap().2, 1);
    }
    #[test]
    fn keeps_original_elimination_and_mapping() {
        let expected = [
            ('E', "Enemy"),
            ('F', "Friends"),
            ('E', "Enemy"),
            ('F', "Friends"),
            ('M', "Marriage"),
            ('E', "Enemy"),
        ];
        for (i, (letter, result)) in expected.into_iter().enumerate() {
            let value = calculate(&"x".repeat(i + 1), "y").unwrap();
            // Counts run from two through seven.
            assert_eq!((value.1, value.0), (letter, result));
        }
    }
}
