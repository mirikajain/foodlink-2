from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
import os

app = Flask(__name__)
# Enable CORS for all routes
CORS(app)

DATA_FILE = os.path.join(
    os.path.dirname(__file__),
    '..',
    'foodlink_bigdata.csv'
)

df = None
try:
    if os.path.exists(DATA_FILE):
        df = pd.read_csv(DATA_FILE)
        df['quantity_kg'] = pd.to_numeric(df['quantity_kg'], errors='coerce').fillna(0)
        df['meals_served'] = pd.to_numeric(df['meals_served'], errors='coerce').fillna(0)
        
        df['co2_saved_kg'] = pd.to_numeric(
            df['co2_saved_kg'],
            errors='coerce'
        ).fillna(0)
        
        df['compost_generated_kg'] = pd.to_numeric(
            df['compost_generated_kg'],
            errors='coerce'
        ).fillna(0)
        
        df['waste_generated_kg'] = pd.to_numeric(
            df['waste_generated_kg'],
            errors='coerce'
        ).fillna(0)
        
        df['created_at'] = pd.to_datetime(df['created_at'], errors='coerce')
    else:
        print(f"Dataset not found at {DATA_FILE}")
except Exception as e:
    print(f"Error loading dataset: {e}")

@app.route('/analytics/overview', methods=['GET'])
def overview():
    try:
        if df is None or df.empty:
            return jsonify({
                "error": "CSV not loaded"
            }), 500
        
        # Calculate totals safely
        total_food = float(df['quantity_kg'].sum())
        total_meals = int(df['meals_served'].sum())
        total_co2 = float(df['co2_saved_kg'].sum())
        total_donations = len(df)
        
        # Calculate monthly trend
        df_valid_dates = df.dropna(subset=['created_at'])
        
        if not df_valid_dates.empty:
            df_valid_dates = df_valid_dates.copy()
            df_valid_dates['month'] = df_valid_dates['created_at'].dt.strftime('%Y-%m')
            monthly_grouped = df_valid_dates.groupby('month')['quantity_kg'].sum().reset_index()
            monthly_grouped = monthly_grouped.sort_values('month')
            
            monthly_trend = [
                {
                    "month": row['month'],
                    "amount": float(row['quantity_kg'])
                }
                for _, row in monthly_grouped.iterrows()
            ]
        else:
            monthly_trend = []
            
        return jsonify({
            "totalFood": total_food,
            "totalMeals": total_meals,
            "totalCO2": total_co2,
            "donations": total_donations,
            "monthlyTrend": monthly_trend
        }), 200
        
    except Exception as e:
        print(f"Error processing analytics: {e}")
        return jsonify({
            "error": "Processing error"
        }), 500

@app.route('/analytics/city-wise', methods=['GET'])
def city_wise():
    try:
        if df is None or df.empty:
            return jsonify({
                "error": "CSV not loaded"
            }), 500
            
        if 'city' not in df.columns or 'quantity_kg' not in df.columns:
            return jsonify({
                "error": "Missing required columns"
            }), 500

        clean_df = df.dropna(subset=['city']).copy()

        clean_df = clean_df[
            clean_df['city'].astype(str).str.strip() != ''
        ]

        city_data = (
            clean_df.groupby('city')['quantity_kg']
            .sum()
            .reset_index()
        )

        city_data = city_data.rename(columns={
            'quantity_kg': 'food'
        })

        city_data = city_data.sort_values(
            by='food',
            ascending=False
        )

        return jsonify(
            city_data.to_dict(orient='records')
        ), 200
    except Exception as e:
        print(f"Error processing city-wise analytics: {e}")
        return jsonify({
            "error": "Processing error"
        }), 500

@app.route('/analytics/sustainability-insights', methods=['GET'])
def sustainability_insights():
    try:
        if df is None or df.empty:
            return jsonify({
                "error": "CSV not loaded"
            }), 500
            
        co2_saved = float(df['co2_saved_kg'].sum())
        
        compost_generated = float(
            df['compost_generated_kg'].sum()
        )
        
        waste_diverted = float(
            df['waste_generated_kg'].sum()
        )
        
        impact_percentage = 0
        
        if waste_diverted > 0:
            impact_percentage = round(
                (compost_generated / waste_diverted) * 100,
                2
            )
            
        print("CO2:", co2_saved)
        print("Compost:", compost_generated)
        print("Waste:", waste_diverted)
        
        return jsonify({
            "co2Saved": co2_saved,
            "compostGenerated": compost_generated,
            "wasteDiverted": waste_diverted,
            "impactPercentage": impact_percentage
        }), 200
        
    except Exception as e:
        print(f"Error processing sustainability insights: {e}")
        return jsonify({
            "error": "Processing error"
        }), 500

print(app.url_map)

if __name__ == '__main__':
    print("FoodLink Analytics Server Running")
    # Run Flask server on port 5001
    app.run(port=5001, debug=False)
