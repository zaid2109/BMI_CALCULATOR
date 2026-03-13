import tkinter as tk
from tkinter import ttk, messagebox
import matplotlib.pyplot as plt
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
import json
import os
from datetime import datetime
import matplotlib.dates as mdates

class BMICalculator:
    def __init__(self, root):
        self.root = root
        self.root.title("BMI Calculator & Tracker")
        self.root.geometry("800x600")
        self.root.resizable(False, False)
        
        # Set up styles
        self.style = ttk.Style()
        self.style.configure("TLabel", font=("Arial", 12))
        self.style.configure("TButton", font=("Arial", 12))
        self.style.configure("TEntry", font=("Arial", 12))
        
        # Initialize variables
        self.weight_var = tk.DoubleVar()
        self.height_var = tk.DoubleVar()
        self.bmi_var = tk.StringVar()
        self.classification_var = tk.StringVar()
        self.history_file = "bmi_history.json"
        self.bmi_history = self.load_history()
        
        # Create tabs
        self.tab_control = ttk.Notebook(root)
        
        self.calculator_tab = ttk.Frame(self.tab_control)
        self.history_tab = ttk.Frame(self.tab_control)
        
        self.tab_control.add(self.calculator_tab, text="BMI Calculator")
        self.tab_control.add(self.history_tab, text="BMI History")
        
        self.tab_control.pack(expand=1, fill="both")
        
        # Set up calculator tab
        self.setup_calculator_tab()
        
        # Set up history tab
        self.setup_history_tab()
    
    def setup_calculator_tab(self):
        # Create frames
        input_frame = ttk.LabelFrame(self.calculator_tab, text="Input Information")
        input_frame.pack(padx=20, pady=20, fill="x")
        
        result_frame = ttk.LabelFrame(self.calculator_tab, text="BMI Results")
        result_frame.pack(padx=20, pady=20, fill="x")
        
        # Weight input
        ttk.Label(input_frame, text="Weight (kg):").grid(row=0, column=0, padx=10, pady=10, sticky="w")
        weight_entry = ttk.Entry(input_frame, textvariable=self.weight_var, width=15)
        weight_entry.grid(row=0, column=1, padx=10, pady=10)
        
        # Height input
        ttk.Label(input_frame, text="Height (m):").grid(row=1, column=0, padx=10, pady=10, sticky="w")
        height_entry = ttk.Entry(input_frame, textvariable=self.height_var, width=15)
        height_entry.grid(row=1, column=1, padx=10, pady=10)
        
        # Calculate button
        calculate_btn = ttk.Button(input_frame, text="Calculate BMI", command=self.calculate_bmi)
        calculate_btn.grid(row=2, column=0, columnspan=2, padx=10, pady=10)
        
        # BMI result
        ttk.Label(result_frame, text="Your BMI:").grid(row=0, column=0, padx=10, pady=10, sticky="w")
        ttk.Label(result_frame, textvariable=self.bmi_var).grid(row=0, column=1, padx=10, pady=10, sticky="w")
        
        # Classification result
        ttk.Label(result_frame, text="Classification:").grid(row=1, column=0, padx=10, pady=10, sticky="w")
        classification_label = ttk.Label(result_frame, textvariable=self.classification_var)
        classification_label.grid(row=1, column=1, padx=10, pady=10, sticky="w")
        
        # Save button
        save_btn = ttk.Button(result_frame, text="Save Result", command=self.save_bmi)
        save_btn.grid(row=2, column=0, columnspan=2, padx=10, pady=10)
    
    def setup_history_tab(self):
        # Create frame for the graph
        graph_frame = ttk.Frame(self.history_tab)
        graph_frame.pack(padx=20, pady=20, fill="both", expand=True)
        
        # Create initial empty graph
        self.figure, self.ax = plt.subplots(figsize=(7, 4), dpi=100)
        self.canvas = FigureCanvasTkAgg(self.figure, graph_frame)
        self.canvas.get_tk_widget().pack(fill="both", expand=True)
        
        # Button to refresh graph
        refresh_btn = ttk.Button(self.history_tab, text="Refresh Graph", command=self.update_graph)
        refresh_btn.pack(pady=10)
        
        # Button to clear history
        clear_btn = ttk.Button(self.history_tab, text="Clear History", command=self.clear_history)
        clear_btn.pack(pady=10)
        
        # Update the graph initially
        self.update_graph()
    
    def calculate_bmi(self):
        try:
            weight = self.weight_var.get()
            height = self.height_var.get()
            
            if weight <= 0 or height <= 0:
                messagebox.showerror("Error", "Weight and height must be positive values")
                return
            
            bmi = weight / (height ** 2)
            self.bmi_var.set(f"{bmi:.2f}")
            
            # Classify BMI
            if bmi < 18.5:
                classification = "Underweight"
            elif 18.5 <= bmi < 25:
                classification = "Normal weight"
            elif 25 <= bmi < 30:
                classification = "Overweight"
            else:
                classification = "Obese"
            
            self.classification_var.set(classification)
            
        except Exception as e:
            messagebox.showerror("Error", f"An error occurred: {str(e)}")
    
    def save_bmi(self):
        if not self.bmi_var.get():
            messagebox.showinfo("Info", "Please calculate BMI first")
            return
        
        try:
            bmi_value = float(self.bmi_var.get())
            today = datetime.now().strftime("%Y-%m-%d")
            
            # Add to history
            self.bmi_history.append({
                "date": today,
                "bmi": bmi_value,
                "classification": self.classification_var.get(),
                "weight": self.weight_var.get(),
                "height": self.height_var.get()
            })
            
            # Save to file
            with open(self.history_file, "w") as f:
                json.dump(self.bmi_history, f)
            
            messagebox.showinfo("Success", "BMI record saved successfully")
            
            # Update graph
            self.update_graph()
            
        except Exception as e:
            messagebox.showerror("Error", f"Failed to save BMI: {str(e)}")
    
    def load_history(self):
        if os.path.exists(self.history_file):
            try:
                with open(self.history_file, "r") as f:
                    return json.load(f)
            except:
                return []
        return []
    
    def update_graph(self):
        self.ax.clear()
        
        if not self.bmi_history:
            self.ax.set_title("No BMI history available")
            self.canvas.draw()
            return
        
        dates = [datetime.strptime(entry["date"], "%Y-%m-%d") for entry in self.bmi_history]
        bmis = [entry["bmi"] for entry in self.bmi_history]
        
        # Plot data
        self.ax.plot(dates, bmis, 'o-', color='blue')
        
        # Add reference lines for BMI categories
        self.ax.axhspan(0, 18.5, alpha=0.2, color='blue', label='Underweight')
        self.ax.axhspan(18.5, 25, alpha=0.2, color='green', label='Normal weight')
        self.ax.axhspan(25, 30, alpha=0.2, color='orange', label='Overweight')
        self.ax.axhspan(30, 50, alpha=0.2, color='red', label='Obese')
        
        # Format the plot
        self.ax.set_title("BMI History Over Time")
        self.ax.set_xlabel("Date")
        self.ax.set_ylabel("BMI")
        self.ax.grid(True)
        self.ax.legend()
        
        # Format date axis
        self.ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y-%m-%d"))
        self.ax.xaxis.set_major_locator(mdates.AutoDateLocator())
        plt.setp(self.ax.xaxis.get_majorticklabels(), rotation=45)
        
        # Update canvas
        self.figure.tight_layout()
        self.canvas.draw()
    
    def clear_history(self):
        if messagebox.askyesno("Confirm", "Are you sure you want to clear all BMI history?"):
            self.bmi_history = []
            if os.path.exists(self.history_file):
                os.remove(self.history_file)
            self.update_graph()
            messagebox.showinfo("Success", "History cleared successfully")

if __name__ == "__main__":
    root = tk.Tk()
    app = BMICalculator(root)
    root.mainloop()
