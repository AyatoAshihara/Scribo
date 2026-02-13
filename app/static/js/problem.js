/**
 * 問題閲覧・回答入力 Alpine.js コンポーネント
 */

function problemViewer(examType, problemId) {
    return {
        examType,
        problemId,
        problem: null,
        loading: true,
        error: null,
        activeTab: '設問ア',
        answers: {
            '設問ア': '',
            '設問イ': '',
            '設問ウ': ''
        },
        submitting: false,
        wordLimits: {
            '設問ア': { min: 600, max: 800 },
            '設問イ': { min: 700, max: 1000 },
            '設問ウ': { min: 600, max: 800 }
        },
        storageKey: `scribo-answer:${examType}:${problemId}`,
        submissionIdKey: `scribo-submission-id:${examType}:${problemId}`,
        submissionId: null,
        lastSavedAt: null,
        isSaving: false,
        previewMode: false,
        
        async init() {
            // submission_idの復元または生成
            this.initSubmissionId();

            // ローカルストレージから回答を復元
            this.restoreAnswers();
            
            // 問題データを取得
            await this.fetchProblem();
            
            // サーバーから最新の下書きを取得（オプション）
            // await this.fetchDraft(); 

            // 自動保存のタイマーセット (30秒ごと)
            setInterval(() => {
                if (this.hasChanges()) {
                    this.saveDraft(true);
                }
            }, 30000);
            
            // Alpine.storeに登録（ダイアログから参照用）
            Alpine.store('problem', this);
        },

        initSubmissionId() {
            const storedId = storage.get(this.submissionIdKey);
            if (storedId) {
                this.submissionId = storedId;
            } else {
                this.submissionId = this.generateUUID();
                storage.set(this.submissionIdKey, this.submissionId);
            }
        },

        generateUUID() {
            if (window.crypto && window.crypto.randomUUID) {
                return window.crypto.randomUUID();
            }
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        },
        
        hasChanges() {
            // 簡易的な変更チェック（本来は前回保存時と比較すべきだが、ここでは回答があるかどうかで判定）
            return Object.values(this.answers).some(a => a.length > 0);
        },

        async fetchDraft() {
            if (!this.submissionId) return;
            try {
                const response = await fetch(`/api/answers/${this.submissionId}`);
                if (response.ok) {
                    const data = await response.json();
                    // サーバーのデータが新しければ採用するロジックなどが本来は必要
                    // ここではローカルストレージ優先とし、マージはしない
                    console.log("Draft found on server:", data);
                }
            } catch (e) {
                console.log("No draft found on server or error:", e);
            }
        },
        
        async saveDraft(silent = false) {
            if (this.isSaving) return;
            this.isSaving = true;
            
            try {
                const response = await fetch('/api/answers', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        submission_id: this.submissionId,
                        exam_type: this.examType,
                        problem_id: this.problemId,
                        answers: this.answers,
                        status: 'draft',
                        metadata: {
                            word_counts: {
                                '設問ア': this.getWordCount('設問ア'),
                                '設問イ': this.getWordCount('設問イ'),
                                '設問ウ': this.getWordCount('設問ウ')
                            }
                        }
                    })
                });
                
                if (!response.ok) {
                    throw new Error('下書き保存に失敗しました');
                }
                
                this.lastSavedAt = new Date();
                if (!silent) {
                    showToast('下書きを保存しました', 'success');
                }
            } catch (e) {
                console.error(e);
                if (!silent) {
                    showToast('下書き保存に失敗しました', 'error');
                }
            } finally {
                this.isSaving = false;
            }
        },
        
        async fetchProblem() {
            this.loading = true;
            this.error = null;
            
            try {
                const response = await fetch(
                    `/api/exams/detail?exam_type=${encodeURIComponent(this.examType)}&problem_id=${encodeURIComponent(this.problemId)}`
                );
                
                if (!response.ok) {
                    throw new Error('問題の取得に失敗しました');
                }
                
                this.problem = await response.json();
                
                // 文字数制限を更新
                if (this.problem.word_count_limits) {
                    this.wordLimits = this.problem.word_count_limits;
                }
                
            } catch (e) {
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        },
        
        getWordCount(question) {
            const text = this.answers[question] || '';
            return countWords(text);
        },
        
        getWordLimit(question) {
            const limit = this.wordLimits[question];
            if (!limit) return '---';
            return `${limit.min}〜${limit.max}字`;
        },
        
        getWordCountBadgeClass(question) {
            const count = this.getWordCount(question);
            const limit = this.wordLimits[question];
            
            if (!limit) return 'badge-ghost';
            
            if (count < limit.min) {
                return 'badge-warning';
            } else if (count > limit.max) {
                return 'badge-error';
            } else {
                return 'badge-success';
            }
        },
        
        // 設問が完了しているか（文字数範囲内）
        isQuestionComplete(question) {
            const count = this.getWordCount(question);
            const limit = this.wordLimits[question];
            if (!limit) return false;
            return count >= limit.min && count <= limit.max;
        },
        
        // 完了した設問数を取得
        getCompletedCount() {
            return ['設問ア', '設問イ', '設問ウ'].filter(q => this.isQuestionComplete(q)).length;
        },
        
        // 目標までの残り文字数
        getRemainingWords(question) {
            const count = this.getWordCount(question);
            const limit = this.wordLimits[question];
            if (!limit) return 0;
            return Math.max(0, limit.min - count);
        },
        
        // 文字数オーバーかどうか
        isOverLimit(question) {
            const count = this.getWordCount(question);
            const limit = this.wordLimits[question];
            if (!limit) return false;
            return count > limit.max;
        },
        
        // オーバーした文字数
        getOverWords(question) {
            const count = this.getWordCount(question);
            const limit = this.wordLimits[question];
            if (!limit) return 0;
            return Math.max(0, count - limit.max);
        },
        
        formatContent(content) {
            if (!content) return '';
            // XSS対策: HTMLエスケープ
            const escaped = content
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
            // エスケープ後に改行を変換
            return escaped
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br>')
                .replace(/^/, '<p>')
                .replace(/$/, '</p>');
        },

        renderMarkdown(content) {
            if (!content) return '<p class="text-base-content/50 italic">（回答が入力されていません）</p>';
            try {
                return marked.parse(content);
            } catch (e) {
                return this.formatContent(content);
            }
        },
        
        saveToLocalStorage() {
            storage.set(this.storageKey, {
                answers: this.answers,
                savedAt: Date.now()
            });
        },
        
        restoreAnswers() {
            const saved = storage.get(this.storageKey);
            if (saved && saved.answers) {
                this.answers = { ...this.answers, ...saved.answers };
            }
        },
        
        async submitAnswer() {
            // 文字数チェック
            const warnings = [];
            for (const [question, answer] of Object.entries(this.answers)) {
                const count = countWords(answer);
                const limit = this.wordLimits[question];
                
                if (limit) {
                    if (count < limit.min) {
                        warnings.push(`${question}: 文字数が不足しています (${count}/${limit.min}字)`);
                    } else if (count > limit.max) {
                        warnings.push(`${question}: 文字数が超過しています (${count}/${limit.max}字)`);
                    }
                }
            }
            
            if (warnings.length > 0) {
                const proceed = confirm(
                    '以下の警告があります。送信しますか？\n\n' + warnings.join('\n')
                );
                if (!proceed) return;
            }
            
            this.submitting = true;
            
            try {
                // 回答を送信
                const response = await fetch('/api/answers', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        submission_id: this.submissionId,
                        exam_type: this.examType,
                        problem_id: this.problemId,
                        answers: this.answers,
                        status: 'submitted',
                        metadata: {
                            word_counts: {
                                '設問ア': this.getWordCount('設問ア'),
                                '設問イ': this.getWordCount('設問イ'),
                                '設問ウ': this.getWordCount('設問ウ')
                            }
                        }
                    })
                });
                
                if (!response.ok) {
                    throw new Error('回答の送信に失敗しました');
                }
                
                const result = await response.json();
                
                // 採点リクエスト
                showToast('回答を送信しました。採点中...', 'success');
                
                const scoringResponse = await fetch('/api/scoring', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        submission_id: result.submission_id
                    })
                });
                
                if (!scoringResponse.ok) {
                    throw new Error('採点リクエストに失敗しました');
                }
                
                // ローカルストレージをクリア
                storage.remove(this.storageKey);
                storage.remove(this.submissionIdKey);
                
                // 結果ページへ遷移
                window.location.href = `/result/${result.submission_id}`;
                
            } catch (e) {
                showToast(e.message, 'error');
            } finally {
                this.submitting = false;
            }
        }
    };
}

// グローバルに公開
window.problemViewer = problemViewer;
