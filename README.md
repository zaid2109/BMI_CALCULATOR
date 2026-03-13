# BMI Calculator & Tracker

## Introduction
The BMI Calculator & Tracker is a comprehensive application that allows users to calculate their Body Mass Index (BMI), classify their weight status, and track their BMI changes over time through visual graphs.

## Objective
This application aims to help users monitor their health by:
1. Calculating BMI based on height and weight
2. Classifying BMI into categories (underweight, normal weight, overweight, or obese)
3. Visualizing BMI changes over time through interactive graphs

## Prerequisites
To run this application, you'll need:
- Python 3.6 or higher
- Tkinter (usually comes with Python)
- Matplotlib library

## Installation
1. Clone or download this repository
2. Install the required dependencies:
   ```
   pip install -r requirements.txt
   ```

## Usage
1. Run the application:
   ```
   python bmi_calculator.py
   ```
2. Enter your weight (in kilograms) and height (in meters)
3. Click "Calculate BMI" to see your BMI value and classification
4. Click "Save Result" to store your BMI record
5. Navigate to the "BMI History" tab to view your BMI trend over time

## BMI Classification
- Underweight: BMI < 18.5
- Normal weight: 18.5 ≤ BMI < 25
- Overweight: 25 ≤ BMI < 30
- Obese: BMI ≥ 30

## Features
- Simple and intuitive user interface
- Real-time BMI calculation and classification
- Historical BMI data visualization
- Color-coded BMI categories in the graph
- Option to clear history

## Data Storage
Your BMI history is stored locally in a JSON file named `bmi_history.json`. No data is sent to external servers.
