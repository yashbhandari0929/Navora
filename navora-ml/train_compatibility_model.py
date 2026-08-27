import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os

def train_compatibility_model():
    print("Loading dataset...")
    dataset_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'freight_fleetcargo_cleaned.csv')
    df = pd.read_csv(dataset_path)

    print(f"Dataset loaded with {len(df)} records.")

    # Target: Predict Vessel Compatibility Score (Percentage)
    target = 'Vessel Compatibility Score (Percentage)'
    
    # Features related to physical vessel vs port constraints
    numerical_features = [
        'Vessel Length Overall (Metres)',
        'Vessel Beam (Metres)',
        'Vessel Draft (Metres)',
        'Port Maximum Length Overall Allowed (Metres)',
        'Port Maximum Beam Allowed (Metres)',
        'Port Maximum Draft Allowed (Metres)',
        'Average Wind Speed (Kilometres per Hour)',
        'Significant Wave Height (Metres)'
    ]
    
    categorical_features = [
        'Vessel Type',
        'Is Port Draft Compatible'
    ]

    df = df.dropna(subset=[target] + numerical_features + categorical_features)

    X = df[numerical_features + categorical_features]
    y = df[target]

    print("Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Preprocessing
    print("Building pipeline...")
    numeric_transformer = StandardScaler()
    categorical_transformer = OneHotEncoder(handle_unknown='ignore')

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numerical_features),
            ('cat', categorical_transformer, categorical_features)
        ])

    # Random Forest Regressor for Compatibility Score
    model = RandomForestRegressor(n_estimators=100, random_state=42, max_depth=10)

    clf = Pipeline(steps=[('preprocessor', preprocessor),
                          ('model', model)])

    print("Training model...")
    clf.fit(X_train, y_train)

    print("Evaluating model...")
    preds = clf.predict(X_test)
    
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    
    print(f"Model Performance:")
    print(f"Mean Absolute Error (MAE): {mae:.2f}%")
    print(f"R-squared (R2): {r2:.4f}")

    print("Saving model...")
    joblib.dump(clf, os.path.join(os.path.dirname(__file__), 'compatibility_model.pkl'))
    print("Model saved to compatibility_model.pkl successfully!")

if __name__ == "__main__":
    train_compatibility_model()
