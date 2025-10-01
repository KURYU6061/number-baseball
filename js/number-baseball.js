// 숫자야구 게임 JavaScript
class NumberBaseballGame {
    constructor() {
        this.answer = this.generateAnswer();
        this.attempts = 0;
        this.maxAttempts = 10;
        this.gameEnded = false;
        this.initializeElements();
        this.setupEventListeners();
        this.updateGameStatus();
    }

    // DOM 요소 초기화
    initializeElements() {
        this.form = document.getElementById('form');
        this.input = document.getElementById('input');
        this.button = this.form.querySelector('button');
        this.logs = document.getElementById('logs');
        
        // 게임 상태 표시 요소 추가
        this.createGameStatusElements();
    }

    // 게임 상태 표시 요소 생성
    createGameStatusElements() {
        const gameContainer = document.querySelector('.game-container') || document.body;
        
        // 게임 상태 섹션 생성
        const statusSection = document.createElement('div');
        statusSection.className = 'game-status';
        statusSection.innerHTML = `
            <div class="status-item">
                <div>시도 횟수</div>
                <div class="status-value" id="attempt-count">0/10</div>
            </div>
            <div class="status-item">
                <div>남은 기회</div>
                <div class="status-value" id="remaining-count">10</div>
            </div>
        `;
        
        // instruction 다음에 삽입
        const instruction = document.querySelector('.instruction');
        instruction.parentNode.insertBefore(statusSection, instruction.nextSibling);
    }

    // 1-9 숫자 중 중복 없는 4자리 정답 생성
    generateAnswer() {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        const answer = [];
        
        for (let i = 0; i < 4; i++) {
            const randomIndex = Math.floor(Math.random() * numbers.length);
            answer.push(numbers[randomIndex]);
            numbers.splice(randomIndex, 1); // 중복 제거
        }
        
        console.log('정답:', answer.join('')); // 디버깅용 (실제 게임에서는 제거)
        return answer;
    }

    // 이벤트 리스너 설정
    setupEventListeners() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        this.input.addEventListener('input', (e) => {
            // 숫자만 입력 허용
            e.target.value = e.target.value.replace(/[^1-9]/g, '');
        });

        // 엔터키 이벤트는 form의 submit 이벤트로 자동 처리됨
        // 별도의 keypress 이벤트 리스너 제거
    }

    // 제출 처리
    handleSubmit() {
        if (this.gameEnded) return;

        const userInput = this.input.value;
        
        // 입력 검증
        if (!this.validateInput(userInput)) {
            return;
        }

        const userNumbers = userInput.split('').map(Number);
        const result = this.calculateResult(userNumbers);
        
        this.attempts++;
        this.logResult(userInput, result);
        this.updateGameStatus();

        // 홈런 확인
        if (result.strikes === 4) {
            this.endGame(true);
            return;
        }

        // 10번 시도 완료 확인
        if (this.attempts >= this.maxAttempts) {
            this.endGame(false);
            return;
        }

        // 입력 필드 초기화
        this.input.value = '';
        this.input.focus();
    }

    // 입력값 검증
    validateInput(input) {
        if (input.length !== 4) {
            alert('4자리 숫자를 입력해주세요!');
            this.input.focus();
            return false;
        }

        // 중복 숫자 검사
        const numbers = input.split('');
        const uniqueNumbers = [...new Set(numbers)];
        if (uniqueNumbers.length !== 4) {
            alert('중복되지 않는 4자리 숫자를 입력해주세요!');
            this.input.value = '';
            this.input.focus();
            return false;
        }

        // 0 포함 검사
        if (input.includes('0')) {
            alert('1-9 숫자만 사용해주세요! (0 제외)');
            this.input.value = '';
            this.input.focus();
            return false;
        }

        return true;
    }

    // 스트라이크와 볼 계산
    calculateResult(userNumbers) {
        let strikes = 0;
        let balls = 0;

        for (let i = 0; i < 4; i++) {
            if (userNumbers[i] === this.answer[i]) {
                strikes++;
            } else if (this.answer.includes(userNumbers[i])) {
                balls++;
            }
        }

        return { strikes, balls };
    }

    // 결과 로그 기록
    logResult(input, result) {
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        
        let resultText = '';
        if (result.strikes === 4) {
            resultText = '<span class="strike">🎉 홈런!</span>';
        } else if (result.strikes === 0 && result.balls === 0) {
            resultText = '<span class="out">아웃</span>';
        } else {
            resultText = '';
            if (result.strikes > 0) {
                resultText += `<span class="strike">${result.strikes} 스트라이크</span>`;
            }
            if (result.balls > 0) {
                resultText += `<span class="ball">${result.balls} 볼</span>`;
            }
        }

        logEntry.innerHTML = `
            <div class="log-attempt">${this.attempts}번째: ${input}</div>
            <div class="log-result">${resultText}</div>
        `;

        this.logs.appendChild(logEntry);
        this.logs.scrollTop = this.logs.scrollHeight;
    }

    // 게임 상태 업데이트
    updateGameStatus() {
        const attemptCount = document.getElementById('attempt-count');
        const remainingCount = document.getElementById('remaining-count');
        
        if (attemptCount) {
            attemptCount.textContent = `${this.attempts}/${this.maxAttempts}`;
        }
        
        if (remainingCount) {
            remainingCount.textContent = this.maxAttempts - this.attempts;
        }
    }

    // 게임 종료
    endGame(isWin) {
        this.gameEnded = true;
        this.button.disabled = true;
        this.input.disabled = true;

        const resultDiv = document.createElement('div');
        resultDiv.className = `game-result ${isWin ? 'win' : 'lose'}`;
        
        if (isWin) {
            resultDiv.innerHTML = `
                🎉 축하합니다! 승리하셨습니다! 🎉
                <br>
                ${this.attempts}번 만에 정답을 맞추셨네요!
                <button class="restart-btn" onclick="game.restart()">다시 게임하기</button>
            `;
        } else {
            resultDiv.innerHTML = `
                😢 아쉽습니다! 패배하셨습니다! 😢
                <div class="answer-reveal">정답: ${this.answer.join('')}</div>
                <button class="restart-btn" onclick="game.restart()">다시 게임하기</button>
            `;
        }

        this.logs.parentNode.appendChild(resultDiv);
    }

    // 게임 재시작
    restart() {
        // 게임 상태 초기화
        this.answer = this.generateAnswer();
        this.attempts = 0;
        this.gameEnded = false;
        
        // UI 초기화
        this.logs.innerHTML = '';
        this.input.value = '';
        this.input.disabled = false;
        this.button.disabled = false;
        this.input.focus();
        
        // 결과 화면 제거
        const gameResult = document.querySelector('.game-result');
        if (gameResult) {
            gameResult.remove();
        }
        
        // 상태 업데이트
        this.updateGameStatus();
    }
}

// 게임 시작
let game;

// DOM 로드 완료 후 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    // HTML에 게임 컨테이너 클래스 추가
    if (!document.querySelector('.game-container')) {
        document.body.innerHTML = `
            <div class="game-container">
                ${document.body.innerHTML}
            </div>
        `;
    }
    
    game = new NumberBaseballGame();
    
    // 입력 필드에 포커스
    game.input.focus();
});

// 전역 함수로 게임 재시작 가능하게
window.restartGame = () => {
    if (game) {
        game.restart();
    }
};