const ScoreGauge = ({ score, label, size = 80 }) => {
    const radius = (size - 8) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const getColor = (s) => {
        if (s >= 80) return '#10b981';
        if (s >= 60) return '#f59e0b';
        if (s >= 40) return '#f97316';
        return '#ef4444';
    };

    return (
        <div className="score-gauge">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="6"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={getColor(score)}
                    strokeWidth="6"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
                <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fff"
                    fontSize={size * 0.25}
                    fontWeight="bold"
                >
                    {score}
                </text>
            </svg>
            {label && <span className="gauge-label">{label}</span>}
        </div>
    );
};
const ResumeScoreCard = ({ application }) => {
    if (!application.resumeScore && application.resumeScore !== 0) {
        return (
            <div className="resume-score-card pending">
                <p>Resume not scored yet</p>
            </div>
        );
    }

    const { resumeScore, scoreBreakdown } = application;

    return (
        <div className="resume-score-card">
            <div className="score-main">
                <ScoreGauge score={resumeScore} label="Overall" size={120} />
            </div>
            <div className="score-breakdown">
                <div className="breakdown-item">
                    <div className="breakdown-header">
                        <span>Skills Match</span>
                        <span>{scoreBreakdown.skillsMatch}%</span>
                    </div>
                    <div className="breakdown-bar">
                        <div className="breakdown-fill" style={{ width: `${scoreBreakdown.skillsMatch}%`, background: '#6366f1' }}></div>
                    </div>
                </div>
                <div className="breakdown-item">
                    <div className="breakdown-header">
                        <span>Experience</span>
                        <span>{scoreBreakdown.experienceMatch}%</span>
                    </div>
                    <div className="breakdown-bar">
                        <div className="breakdown-fill" style={{ width: `${scoreBreakdown.experienceMatch}%`, background: '#8b5cf6' }}></div>
                    </div>
                </div>
                <div className="breakdown-item">
                    <div className="breakdown-header">
                        <span>Education</span>
                        <span>{scoreBreakdown.educationMatch}%</span>
                    </div>
                    <div className="breakdown-bar">
                        <div className="breakdown-fill" style={{ width: `${scoreBreakdown.educationMatch}%`, background: '#ec4899' }}></div>
                    </div>
                </div>
                <div className="breakdown-item">
                    <div className="breakdown-header">
                        <span>Formatting</span>
                        <span>{scoreBreakdown.formattingScore}%</span>
                    </div>
                    <div className="breakdown-bar">
                        <div className="breakdown-fill" style={{ width: `${scoreBreakdown.formattingScore}%`, background: '#14b8a6' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export { ScoreGauge };
export default ResumeScoreCard;
