// 워터마크 감지 함수
function detectWatermark(text) {
    const watermarks = {
        count: 0,
        types: new Set(),
        positions: []
    };

    // 감지된 위치 추적용 Set
    const detectedPositions = new Set();

    // 1. 이모지+변형선택자 패턴 먼저 검사 (예: 😂 + \uFE0F)
    const emojiWithVSPattern = /(?<emoji>[\p{Emoji}])(?<vs>[\uFE00-\uFE0F])/gu;
    let match;
    
    while ((match = emojiWithVSPattern.exec(text)) !== null) {
        const emojiPos = match.index;
        const vsPos = emojiPos + match.groups.emoji.length;
        const vsChar = match.groups.vs;

        // 이미 감지된 위치가 아닌 경우만 처리
        if (!detectedPositions.has(vsPos)) {
            watermarks.count++;
            watermarks.types.add('이모지 변형 선택자');
            detectedPositions.add(vsPos);

            const unicode = `U+${vsChar.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
            watermarks.positions.push({
                type: '이모지 변형 선택자',
                position: vsPos,
                char: vsChar,
                unicode: unicode,
                description: '이모지에 적용된 변형 선택자',
                context: getContext(text, vsPos)
            });
        }
    }

    // 2. 단독 제어 문자 패턴 검사
    const patterns = [
        {
            type: '제로 너비 문자',
            regex: /[\u200B-\u200F\u2060-\u2064\uFEFF]/g,
            description: '보이지 않는 공백이나 제어 문자'
        },
        {
            type: '특수 공백',
            regex: /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g,
            description: '일반 공백과 다른 특수 공백 문자'
        }
    ];

    // 이미 감지되지 않은 위치의 제어 문자만 검사
    patterns.forEach(pattern => {
        while ((match = pattern.regex.exec(text)) !== null) {
            const pos = match.index;
            
            if (!detectedPositions.has(pos)) {
                watermarks.count++;
                watermarks.types.add(pattern.type);
                detectedPositions.add(pos);

                const charCode = match[0].codePointAt(0);
                const unicode = `U+${charCode.toString(16).toUpperCase().padStart(4, '0')}`;
                
                watermarks.positions.push({
                    type: pattern.type,
                    position: pos,
                    char: match[0],
                    unicode: unicode,
                    description: pattern.description,
                    context: getContext(text, pos)
                });
            }
        }
    });

    // 감지된 워터마크 위치 정렬
    watermarks.positions.sort((a, b) => a.position - b.position);

    showDetectionResult(watermarks);
    return watermarks;
}

// 컨텍스트 가져오기 함수
function getContext(text, position, contextSize = 20) {
    const start = Math.max(0, position - contextSize);
    const end = Math.min(text.length, position + contextSize);
    const prefix = text.substring(start, position);
    const suffix = text.substring(position + 1, end);
    
    return {
        full: text.substring(start, end),
        position: position - start,
        prefix: prefix,
        suffix: suffix
    };
}

// 감지 결과 표시 함수
function showDetectionResult(watermarks) {
    const resultDiv = document.getElementById('detection-result');
    
    if (watermarks.count > 0) {
        // 원본 텍스트를 가져옴
        const originalText = document.getElementById('content-input').value;
        
        // 워터마크 위치를 정렬
        watermarks.positions.sort((a, b) => a.position - b.position);
        
        // 결과 HTML 생성
        let html = `
            <h3 style="color: #dc2626; margin-bottom: 15px;">워터마크 감지 결과</h3>
            <div style="margin-bottom: 15px;">
                <p><strong>발견된 워터마크 수:</strong> ${watermarks.count}개</p>
                <p><strong>워터마크 종류:</strong> ${Array.from(watermarks.types).join(', ')}</p>
            </div>
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px;">
                <h4 style="margin-bottom: 10px;">전체 텍스트 (워터마크 강조 표시)</h4>
                <div class="highlight-text">`;

        // 전체 텍스트에 워터마크 표시
        let lastPos = 0;
        watermarks.positions.forEach(mark => {
            html += escapeHtml(originalText.substring(lastPos, mark.position));
            html += `<span class="watermark-highlight" title="${mark.type}: ${mark.description}">${mark.char}[${mark.unicode}]</span>`;
            lastPos = mark.position + 1;
        });
        html += escapeHtml(originalText.substring(lastPos));

        html += `</div></div>`;
        resultDiv.innerHTML = html;
    } else {
        resultDiv.innerHTML = '<p class="success-message">워터마크가 발견되지 않았습니다.</p>';
    }
}

// HTML 이스케이프 함수
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// 워터마크 제거 함수
function removeWatermark(text) {
    let cleaned = text
        .replace(/[\uFE00-\uFE0F]/g, '')
        .replace(/[\u200B-\u200F\u2060-\u2064\uFEFF]/g, '')
        .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ');

    document.getElementById('removal-result').innerHTML = `
        <h3 style="color: #2563eb; margin-bottom: 15px;">워터마크 제거 결과</h3>
        <div style="position: relative;">
            <textarea id="cleaned-text">${cleaned}</textarea>
            <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
                <button class="copy-button" onclick="copyCleanedText()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    결과 복사
                </button>
            </div>
        </div>
    `;

    return cleaned;
}

// 복사 기능을 위한 함수
function copyCleanedText() {
    const textarea = document.getElementById('cleaned-text');
    textarea.select();
    textarea.setSelectionRange(0, 99999); // 모바일 지원
    
    try {
        document.execCommand('copy');
        // 복사 성공 표시
        const copyButton = document.querySelector('.copy-button');
        const originalContent = copyButton.innerHTML;
        copyButton.classList.add('copied');
        copyButton.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 6L9 17l-5-5"></path>
            </svg>
            복사 완료
        `;
        
        // 3초 후 버튼 상태 복원
        setTimeout(() => {
            copyButton.classList.remove('copied');
            copyButton.innerHTML = originalContent;
        }, 3000);
    } catch (err) {
        console.error('복사 실패:', err);
        alert('복사에 실패했습니다. 텍스트를 직접 선택해서 복사해주세요.');
    }

    // 선택 해제
    window.getSelection().removeAllRanges();
}

// 남은 워터마크 표시 함수
function showRemainingWatermarks(text, watermarks) {
    let html = '';
    let lastPos = 0;
    
    watermarks.positions.forEach(mark => {
        html += escapeHtml(text.substring(lastPos, mark.position));
        html += `<span class="watermark-highlight" title="${mark.type}: ${mark.description}">${mark.char}[${mark.unicode}]</span>`;
        lastPos = mark.position + 1;
    });
    
    html += escapeHtml(text.substring(lastPos));
    return html;
}

// 이벤트 리스너 설정
document.addEventListener('DOMContentLoaded', function() {
    // 워터마크 감지 버튼
    document.getElementById('detect-button').onclick = function() {
        const text = document.getElementById('content-input').value;
        if (!text.trim()) {
            alert('텍스트를 입력해주세요.');
            return;
        }
        // 제거 결과 초기화
        document.getElementById('removal-result').innerHTML = '';
        detectWatermark(text);
    };

    // 워터마크 제거 버튼
    document.getElementById('remove-button').onclick = function() {
        const text = document.getElementById('content-input').value;
        if (!text.trim()) {
            alert('텍스트를 입력해주세요.');
            return;
        }
        
        const originalWatermarks = detectWatermark(text);
        const cleaned = removeWatermark(text);
        const remainingWatermarks = detectWatermark(cleaned);

        // 제거 작업 결과 표시
        document.getElementById('detection-result').innerHTML = `
            <h3 style="color: #2563eb; margin-bottom: 15px;">워터마크 제거 작업 결과</h3>
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px;">
                <div style="margin-bottom: 15px;">
                    <p><strong>원본 워터마크 수:</strong> ${originalWatermarks.count}개</p>
                    <p><strong>제거된 워터마크 수:</strong> ${originalWatermarks.count - remainingWatermarks.count}개</p>
                    ${remainingWatermarks.count > 0 
                        ? `<p class="error-message">남은 워터마크 수: ${remainingWatermarks.count}개</p>
                           <p class="warning-message">남은 워터마크 종류: ${Array.from(remainingWatermarks.types).join(', ')}</p>`
                        : '<p class="success-message">모든 워터마크가 성공적으로 제거되었습니다!</p>'
                    }
                </div>
                ${remainingWatermarks.count > 0 
                    ? `<div style="background-color: white; padding: 15px; border-radius: 4px; border-left: 4px solid #dc2626;">
                        <p style="color: #dc2626; margin-bottom: 10px;"><strong>제거되지 않은 워터마크 위치:</strong></p>
                        <div class="highlight-text">
                            ${showRemainingWatermarks(cleaned, remainingWatermarks)}
                        </div>
                      </div>`
                    : ''
                }
            </div>
        `;
    };

    // content-input에 입력 이벤트 리스너 추가
    document.getElementById('content-input').addEventListener('input', function() {
        // 결과 초기화
        document.getElementById('removal-result').innerHTML = '';
        document.getElementById('detection-result').innerHTML = '';
    });
});