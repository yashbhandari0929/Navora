import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os

def train_freight_model():
    print("Loading dataset...")
    # Go up one level to reach the datasets folder
    dataset_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'freight_fleetcargo_cleaned.csv')
    df = pd.read_csv(dataset_path)

    print(f"Dataset loaded with {len(df)} records.")

    # Select Features and Target
    # We want to predict 'Freight Rate (USD per Metric Tonne)'
    target = 'Freight Rate (USD per Metric Tonne)'
    
    # Selecting numerical and categorical features relevant to freight rates
    numerical_features = [
        'Cargo Quantity (Metric Tonnes)', 
        'Route Distance (Nautical Miles)',
        'Estimated Voyage Duration (Days)',
        'Baltic Dry Index',
        'Baltic Capesize Index',
        'Baltic Panamax Index',
        'Thermal Coal Price (USD per Metric Tonne)',
        'Iron Ore Price (USD per Metric Tonne)',
        'Crude Oil Price (USD per Barrel)',
        'Very Low Sulphur Fuel Oil Price (USD per Metric Tonne)'
    ]
    
    categorical_features = [
        'Commodity Type',
        'Vessel Type',
        'Route Identifier'
    ]

    # Drop rows where target is missing
    df = df.dropna(subset=[target] + numerical_features + categorical_features)

    X = df[numerical_features + categorical_features]
    y = df[target]

    print("Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Preprocessing pipeline
    print("Building pipeline...")
    numeric_transformer = StandardScaler()
    categorical_transformer = OneHotEncoder(handle_unknown='ignore')

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numerical_features),
            ('cat', categorical_transformer, categorical_features)
        ])

    # XGBoost Regressor
    model = xgb.XGBRegressor(
        n_estimators=100, 
        learning_rate=0.1, 
        max_depth=6, 
        random_state=42,
        objective='reg:squarederror'
    )

    # Bundle preprocessing and modeling code in a pipeline
    clf = Pipeline(steps=[('preprocessor', preprocessor),
                          ('model', model)])

    print("Training model...")
    clf.fit(X_train, y_train)

    print("Evaluating model...")
    preds = clf.predict(X_test)
    
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    
    print(f"Model Performance:")
    print(f"Mean Absolute Error (MAE): ${mae:.2f}")
    print(f"R-squared (R2): {r2:.4f}")

    print("Saving model...")
    joblib.dump(clf, os.path.join(os.path.dirname(__file__), 'freight_xgboost_model.pkl'))
    print("Model saved to freight_xgboost_model.pkl successfully!")

if __name__ == "__main__":
    train_freight_model()
