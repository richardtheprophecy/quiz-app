// App.js
// Sample correct answers:
// Q1 correct: 1 (False)
// Q2 correct: 0 (HTML)
// Q3 correct: [0, 2] (JavaScript and Python)

import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { Button, ButtonGroup } from '@rneui/themed';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const sampleQuestions = [
  {
    prompt: 'React Native apps run only in the browser.',
    type: 'true-false',
    choices: ['True', 'False'],
    correct: 1,
  },
  {
    prompt: 'Which language is used to structure web pages?',
    type: 'multiple-choice',
    choices: ['HTML', 'CSS', 'Photoshop', 'Figma'],
    correct: 0,
  },
  {
    prompt: 'Which of the following are programming languages?',
    type: 'multiple-answer',
    choices: ['JavaScript', 'JPEG', 'Python', 'PNG'],
    correct: [0, 2],
  },
];

function StartScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Quiz App</Text>
        <Text style={styles.subtitle}>Press start to begin the quiz.</Text>

        <Button
          title="Start Quiz"
          onPress={() =>
            navigation.replace('Question', {
              data: sampleQuestions,
              index: 0,
              answers: [],
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

export function Question({ route, navigation }) {
  const { data, index, answers = [] } = route.params;
  const question = data[index];

  const [selectedIndex, setSelectedIndex] = useState(undefined);
  const [selectedIndexes, setSelectedIndexes] = useState([]);

  const toggleMultiChoice = (choiceIndex) => {
    setSelectedIndexes((prev) => {
      if (prev.includes(choiceIndex)) {
        return prev.filter((item) => item !== choiceIndex);
      }
      return [...prev, choiceIndex];
    });
  };

  const handleNext = () => {
    const updatedAnswers = [...answers];

    if (question.type === 'multiple-answer') {
      updatedAnswers[index] = [...selectedIndexes].sort((a, b) => a - b);
    } else {
      updatedAnswers[index] = selectedIndex;
    }

    if (index === data.length - 1) {
      navigation.replace('Summary', {
        data,
        answers: updatedAnswers,
      });
    } else {
      navigation.replace('Question', {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    }
  };

  const isNextDisabled =
    question.type === 'multiple-answer'
      ? selectedIndexes.length === 0
      : selectedIndex === undefined;

  const multiAnswerButtons = question.choices.map((choice, choiceIndex) => ({
    element: () => {
      const selected = selectedIndexes.includes(choiceIndex);

      return (
        <Pressable
          onPress={() => toggleMultiChoice(choiceIndex)}
          style={({ pressed }) => [
            styles.multiChoiceButton,
            selected && styles.multiChoiceButtonSelected,
            pressed && styles.multiChoiceButtonPressed,
          ]}
        >
          <Text
            style={[
              styles.multiChoiceText,
              selected && styles.multiChoiceTextSelected,
            ]}
          >
            {choice}
          </Text>
        </Pressable>
      );
    },
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.progress}>
          Question {index + 1} of {data.length}
        </Text>

        <Text style={styles.prompt}>{question.prompt}</Text>

        {question.type === 'multiple-answer' ? (
          <View style={styles.multiGroupWrapper} testID="choices">
            {multiAnswerButtons.map((button, i) => (
              <View key={i} style={styles.multiRow}>
                {button.element()}
              </View>
            ))}
          </View>
        ) : (
          <ButtonGroup
            key={`question-${index}`}
            testID="choices"
            buttons={question.choices}
            vertical
            selectedIndex={selectedIndex}
            onPress={setSelectedIndex}
            containerStyle={styles.groupContainer}
            selectedButtonStyle={styles.selectedButton}
            selectedTextStyle={styles.selectedText}
            textStyle={styles.buttonText}
          />
        )}

        {question.type === 'multiple-answer' && (
          <Text style={styles.helperText}>
            Selected:{' '}
            {selectedIndexes.length > 0
              ? selectedIndexes.map((i) => question.choices[i]).join(', ')
              : 'None'}
          </Text>
        )}

        <Button
          testID="next-question"
          title={index === data.length - 1 ? 'Finish Quiz' : 'Next Question'}
          onPress={handleNext}
          disabled={isNextDisabled}
        />
      </View>
    </SafeAreaView>
  );
}

export function Summary({ route }) {
  const { data, answers = [] } = route.params;

  const score = useMemo(() => {
    return data.reduce((total, question, i) => {
      const userAnswer = answers[i];

      if (question.type === 'multiple-answer') {
        const correctSorted = [...question.correct].sort((a, b) => a - b);
        const userSorted = Array.isArray(userAnswer)
          ? [...userAnswer].sort((a, b) => a - b)
          : [];

        const isCorrect =
          correctSorted.length === userSorted.length &&
          correctSorted.every((value, idx) => value === userSorted[idx]);

        return total + (isCorrect ? 1 : 0);
      }

      return total + (userAnswer === question.correct ? 1 : 0);
    }, 0);
  }, [data, answers]);

  const renderChoice = (question, choice, choiceIndex, userAnswer) => {
    const correctIndexes = Array.isArray(question.correct)
      ? question.correct
      : [question.correct];

    const chosenIndexes = Array.isArray(userAnswer)
      ? userAnswer
      : userAnswer === undefined
      ? []
      : [userAnswer];

    const isCorrectChoice = correctIndexes.includes(choiceIndex);
    const isChosen = chosenIndexes.includes(choiceIndex);
    const isIncorrectChosen = isChosen && !isCorrectChoice;

    return (
      <Text
        key={`${question.prompt}-${choiceIndex}`}
        style={[
          styles.choiceText,
          isChosen && isCorrectChoice && styles.boldText,
          isIncorrectChosen && styles.strikeText,
        ]}
      >
        {choice}
      </Text>
    );
  };

  const renderResultText = (question, userAnswer) => {
    if (question.type === 'multiple-answer') {
      const correctSorted = [...question.correct].sort((a, b) => a - b);
      const userSorted = Array.isArray(userAnswer)
        ? [...userAnswer].sort((a, b) => a - b)
        : [];

      const isCorrect =
        correctSorted.length === userSorted.length &&
        correctSorted.every((value, idx) => value === userSorted[idx]);

      return isCorrect ? 'Correct' : 'Incorrect';
    }

    return userAnswer === question.correct ? 'Correct' : 'Incorrect';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.summaryContainer}>
        <Text style={styles.title}>Summary</Text>

        <Text testID="total" style={styles.total}>
          Total Score: {score}/{data.length}
        </Text>

        {data.map((question, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.questionNumber}>Question {i + 1}</Text>
            <Text style={styles.summaryPrompt}>{question.prompt}</Text>
            <Text style={styles.result}>{renderResultText(question, answers[i])}</Text>

            <View style={styles.choicesBlock}>
              {question.choices.map((choice, choiceIndex) =>
                renderChoice(question, choice, choiceIndex, answers[i])
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Start"
        screenOptions={{
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="Start" component={StartScreen} />
        <Stack.Screen name="Question" component={Question} />
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inner: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  summaryContainer: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  progress: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  prompt: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  summaryPrompt: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  groupContainer: {
    marginBottom: 18,
  },
  selectedButton: {
    backgroundColor: '#2089dc',
  },
  selectedText: {
    color: '#fff',
    fontWeight: '700',
  },
  buttonText: {
    fontSize: 16,
  },
  multiGroupWrapper: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 18,
    backgroundColor: '#fff',
  },
  multiRow: {
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#d9d9d9',
  },
  multiChoiceButton: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },
  multiChoiceButtonSelected: {
    backgroundColor: '#2089dc',
  },
  multiChoiceButtonPressed: {
    opacity: 0.85,
  },
  multiChoiceText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#111',
  },
  multiChoiceTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  helperText: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  total: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    marginBottom: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  result: {
    fontSize: 16,
    marginBottom: 10,
  },
  choicesBlock: {
    marginTop: 8,
  },
  choiceText: {
    fontSize: 16,
    marginBottom: 6,
  },
  boldText: {
    fontWeight: '700',
  },
  strikeText: {
    textDecorationLine: 'line-through',
  },
});