import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { grammarService } from '../services/grammarService';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, BookOpenIcon, AcademicCapIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const GrammarDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [topic, setTopic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('content');
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadTopic();
    }, [id]);

    const loadTopic = async () => {
        setLoading(true);
        try {
            const response = await grammarService.getTopicDetail(id);
            if (response.success) {
                setTopic(response.data);
                console.log('Topic data:', response.data);
            } else {
                toast.error('Không tìm thấy bài học');
                navigate('/grammar');
            }
        } catch (error) {
            console.error('Error loading topic:', error);
            toast.error('Có lỗi xảy ra');
            navigate('/grammar');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (exerciseId, answer, isCorrect) => {
        setAnswers(prev => ({
            ...prev,
            [exerciseId]: { answer, isCorrect }
        }));
    };

    const handleSubmit = async () => {
        const totalQuestions = topic?.exercises?.length || 0;
        const answeredCount = Object.keys(answers).length;
        
        if (answeredCount !== totalQuestions) {
            toast.error(`Bạn mới trả lời ${answeredCount}/${totalQuestions} câu hỏi`);
            return;
        }

        setSubmitting(true);
        try {
            // Gửi đáp án lên server để tính điểm
            const formattedAnswers = {};
            Object.keys(answers).forEach(key => {
                formattedAnswers[key] = answers[key].answer;
            });
            
            const response = await grammarService.submitExercise(id, formattedAnswers);
            if (response.success) {
                setResult(response.data);
                toast.success(`Bạn đạt ${response.data.score} điểm!`);
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Có lỗi xảy ra');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setAnswers({});
        setResult(null);
    };

    const getLevelBadge = (level) => {
        switch(level) {
            case 'beginner': return <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">🌱 Sơ cấp</span>;
            case 'intermediate': return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full">📖 Trung cấp</span>;
            case 'advanced': return <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">🎓 Nâng cao</span>;
            default: return null;
        }
    };

    const renderContent = (htmlContent) => {
        if (!htmlContent) return <p>Đang cập nhật nội dung...</p>;
        return <div dangerouslySetInnerHTML={{ __html: htmlContent }} />;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!topic) return null;

    const totalQuestions = topic.exercises?.length || 0;
    const answeredCount = Object.keys(answers).length;
    const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/grammar')}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
                >
                    <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <h1 className="text-2xl font-bold text-gray-800">{topic.title}</h1>
                        {getLevelBadge(topic.level)}
                    </div>
                    <p className="text-gray-500 text-sm mt-1">{topic.description}</p>
                </div>
            </div>

            {/* Ảnh đại diện */}
            {topic.featured_image && (
                <div className="rounded-2xl overflow-hidden shadow-md bg-gray-100">
                    <img 
                        src={topic.featured_image} 
                        alt={topic.title}
                        className="w-full h-64 object-cover"
                        onError={(e) => { e.target.style.display = 'none' }}
                    />
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('content')}
                    className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${
                        activeTab === 'content'
                            ? 'text-purple-600 border-b-2 border-purple-600'
                            : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <BookOpenIcon className="h-5 w-5" />
                    Nội dung bài học
                </button>
                {topic.exercises && topic.exercises.length > 0 && (
                    <button
                        onClick={() => setActiveTab('exercise')}
                        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all ${
                            activeTab === 'exercise'
                                ? 'text-purple-600 border-b-2 border-purple-600'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <AcademicCapIcon className="h-5 w-5" />
                        Bài tập ({topic.exercises.length})
                        {answeredCount > 0 && answeredCount < totalQuestions && (
                            <span className="ml-1 px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                                {answeredCount}/{totalQuestions}
                            </span>
                        )}
                        {answeredCount === totalQuestions && !result && (
                            <span className="ml-1 px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                                Đã làm
                            </span>
                        )}
                    </button>
                )}
            </div>

            {/* Tab Nội dung bài học */}
            {activeTab === 'content' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-sm p-8"
                >
                    <div className="grammar-content prose prose-lg max-w-none">
                        {renderContent(topic.content_html)}
                    </div>
                </motion.div>
            )}

            {/* Tab Bài tập - LÀM BÀI TẬP */}
            {activeTab === 'exercise' && topic.exercises && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {/* Progress bar */}
                    {!result && (
                        <div className="bg-white rounded-xl p-4 shadow-sm">
                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                <span>Tiến độ làm bài</span>
                                <span>{answeredCount}/{totalQuestions} câu</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Danh sách câu hỏi */}
                    {!result ? (
                        <>
                            <div className="space-y-5">
                                {topic.exercises.map((exercise, idx) => {
                                    const userAnswer = answers[exercise.id];
                                    const isAnswered = !!userAnswer;
                                    
                                    return (
                                        <div key={exercise.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                            <div className={`p-5 ${isAnswered ? 'border-l-4 border-purple-500' : ''}`}>
                                                <div className="flex items-start gap-3">
                                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                                                        isAnswered 
                                                            ? 'bg-purple-600 text-white'
                                                            : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                        {idx + 1}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-gray-800 font-medium mb-4">{exercise.question}</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {exercise.options && exercise.options.map((option, optIdx) => (
                                                                <button
                                                                    key={optIdx}
                                                                    onClick={() => handleAnswer(exercise.id, option, null)}
                                                                    className={`p-3 rounded-xl text-left transition-all ${
                                                                        answers[exercise.id]?.answer === option
                                                                            ? 'bg-purple-100 border-purple-500 border-2'
                                                                            : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                                                                    }`}
                                                                >
                                                                    {option}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            
                            {/* Nút nộp bài */}
                            {answeredCount === totalQuestions && (
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="w-full bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition disabled:opacity-50"
                                >
                                    {submitting ? 'Đang chấm điểm...' : 'Nộp bài'}
                                </button>
                            )}
                        </>
                    ) : (
                        /* KẾT QUẢ SAU KHI LÀM BÀI */
                        <div className="bg-white rounded-2xl shadow-sm p-8">
                            <div className="text-center">
                                <div className="text-6xl mb-4">
                                    {result.score >= 80 ? '🎉' : result.score >= 50 ? '👍' : '📚'}
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Kết quả bài tập</h2>
                                <div className="text-5xl font-bold text-purple-600 mb-2">
                                    {result.score}%
                                </div>
                                <p className="text-gray-600 mb-4">
                                    Đúng {result.correctCount}/{result.totalQuestions} câu
                                </p>
                                <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                                    <div 
                                        className="h-3 rounded-full bg-purple-600 transition-all"
                                        style={{ width: `${result.score}%` }}
                                    />
                                </div>
                                
                                {/* Chi tiết từng câu */}
                                <div className="mt-8 text-left border-t pt-6">
                                    <h3 className="font-semibold text-gray-800 mb-4">Chi tiết các câu hỏi:</h3>
                                    <div className="space-y-4">
                                        {result.results && result.results.map((res, idx) => (
                                            <div key={idx} className={`p-4 rounded-xl ${res.isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                                                <div className="flex items-center gap-2 mb-2">
                                                    {res.isCorrect ? (
                                                        <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                                    ) : (
                                                        <XCircleIcon className="h-5 w-5 text-red-600" />
                                                    )}
                                                    <span className="font-medium">Câu {idx + 1}</span>
                                                </div>
                                                <p className="text-gray-700 text-sm">Đáp án của bạn: <span className="font-medium">{res.userAnswer || 'Chưa trả lời'}</span></p>
                                                {!res.isCorrect && (
                                                    <p className="text-gray-600 text-sm mt-1">Đáp án đúng: <span className="font-medium text-green-600">{res.correctAnswer}</span></p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <button
                                    onClick={handleReset}
                                    className="mt-6 bg-purple-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-purple-700 transition"
                                >
                                    Làm lại bài tập
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* CSS cho nội dung */}
            <style>{`
                .grammar-content {
                    line-height: 1.8;
                    color: #374151;
                }
                .grammar-content h1 {
                    font-size: 2rem;
                    font-weight: 700;
                    margin-top: 1.5rem;
                    margin-bottom: 1rem;
                    color: #1f2937;
                    border-bottom: 2px solid #e5e7eb;
                    padding-bottom: 0.5rem;
                }
                .grammar-content h2 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-top: 1.5rem;
                    margin-bottom: 0.75rem;
                    color: #1f2937;
                }
                .grammar-content h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-top: 1rem;
                    margin-bottom: 0.5rem;
                    color: #1f2937;
                }
                .grammar-content p {
                    margin-bottom: 1rem;
                }
                .grammar-content ul, .grammar-content ol {
                    margin-left: 1.5rem;
                    margin-bottom: 1rem;
                }
                .grammar-content img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.5rem;
                    margin: 1rem 0;
                }
                .grammar-content .example-box {
                    background-color: #eff6ff;
                    border-left: 4px solid #3b82f6;
                    padding: 1rem;
                    border-radius: 0.5rem;
                    margin: 1rem 0;
                }
                .grammar-content .note-box {
                    background-color: #fef3c7;
                    border-left: 4px solid #f59e0b;
                    padding: 1rem;
                    border-radius: 0.5rem;
                    margin: 1rem 0;
                }
            `}</style>
        </div>
    );
};

export default GrammarDetail;