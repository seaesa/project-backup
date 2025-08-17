from sklearn.ensemble import IsolationForest

def detect_anomalies(df):
    X = df[['Revenue']].values
    clf = IsolationForest(contamination=0.1, random_state=42)
    preds = clf.fit_predict(X)
    df['Anomaly'] = preds
    anomalies = df[df['Anomaly'] == -1][['Year', 'Month', 'Revenue']].to_dict(orient='records')
    return anomalies