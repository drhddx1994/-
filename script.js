document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const countInput = document.getElementById('count');
    const countSlider = document.getElementById('countSlider');
    const lengthInput = document.getElementById('length');
    const lengthSlider = document.getElementById('lengthSlider');
    const includeNumbers = document.getElementById('includeNumbers');
    const includeLowercase = document.getElementById('includeLowercase');
    const includeUppercase = document.getElementById('includeUppercase');
    const includeSymbols = document.getElementById('includeSymbols');
    const generateBtn = document.getElementById('generateBtn');
    const resultsSection = document.getElementById('results');
    const resultsList = document.getElementById('resultsList');
    const copyAllBtn = document.getElementById('copyAllBtn');
    const clearResultsBtn = document.getElementById('clearResultsBtn');
    const strengthIndicator = document.getElementById('strengthIndicator');
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const saveConfigBtn = document.getElementById('saveConfigBtn');
    const appBody = document.getElementById('appBody');

    // 初始化主题
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (savedTheme === 'dark') {
        appBody.classList.add('dark');
        themeIcon.classList.remove('fa-moon-o');
        themeIcon.classList.add('fa-sun-o');
        document.documentElement.classList.add('dark');
    }

    // 加载保存的配置
    const savedConfig = JSON.parse(localStorage.getItem('generatorConfig')) || {};
    if (savedConfig) {
        countInput.value = savedConfig.count || 5;
        countSlider.value = savedConfig.count || 5;
        lengthInput.value = savedConfig.length || 12;
        lengthSlider.value = savedConfig.length || 12;
        includeNumbers.checked = savedConfig.includeNumbers !== false;
        includeLowercase.checked = savedConfig.includeLowercase !== false;
        includeUppercase.checked = savedConfig.includeUppercase !== false;
        includeSymbols.checked = savedConfig.includeSymbols !== false;
    }

    // 加载历史记录
    loadHistory();

    // 字符集定义
    const charSets = {
        numbers: '0123456789',
        lowercase: 'abcdefghijklmnopqrstuvwxyz',
        uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
    };

    // 生成单个随机字符串
    function generateRandomString(length, charSet) {
        let result = '';
        const charSetLength = charSet.length;
        for (let i = 0; i < length; i++) {
            result += charSet.charAt(Math.floor(Math.random() * charSetLength));
        }
        return result;
    }

    // 复制到剪贴板
    function copyToClipboard(text, button) {
        navigator.clipboard.writeText(text).then(() => {
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fa fa-check mr-1"></i> 已复制';
            button.classList.remove('bg-gray-200', 'hover:bg-gray-300');
            button.classList.add('bg-green-500');

            setTimeout(() => {
                button.innerHTML = originalText;
                button.classList.remove('bg-green-500');
                button.classList.add('bg-gray-200', 'hover:bg-gray-300');
            }, 2000);
        });
    }

    // 计算密码强度
    function calculatePasswordStrength(password) {
        let strength = 0;
        const length = password.length;

        // 长度评分
        if (length >= 12) strength += 30;
        else if (length >= 8) strength += 20;
        else if (length >= 6) strength += 10;

        // 字符类型评分
        if (/[A-Z]/.test(password)) strength += 20;
        if (/[a-z]/.test(password)) strength += 20;
        if (/[0-9]/.test(password)) strength += 15;
        if (/[^A-Za-z0-9]/.test(password)) strength += 15;

        // 设置强度显示
        strengthBar.className = 'h-2.5 rounded-full transition-all duration-500';
        strengthText.textContent = '';

        if (strength < 40) {
            strengthBar.classList.add('strength-weak');
            strengthBar.style.width = '33%';
            strengthText.textContent = '弱密码 - 建议增加长度或包含更多字符类型';
        } else if (strength < 70) {
            strengthBar.classList.add('strength-medium');
            strengthBar.style.width = '66%';
            strengthText.textContent = '中等强度 - 可以增加长度来提高安全性';
        } else {
            strengthBar.classList.add('strength-strong');
            strengthBar.style.width = '100%';
            strengthText.textContent = '强密码 - 安全性良好';
        }

        return strength;
    }

    // 保存到历史记录
    function saveToHistory(strings) {
        const history = JSON.parse(localStorage.getItem('generatorHistory') || '[]');
        const timestamp = new Date().toLocaleString();
        history.unshift({ timestamp, strings });

        // 限制历史记录数量
        if (history.length > 20) history.pop();

        localStorage.setItem('generatorHistory', JSON.stringify(history));
        loadHistory();
    }

    // 加载历史记录
    function loadHistory() {
        const history = JSON.parse(localStorage.getItem('generatorHistory') || '[]');
        historyList.innerHTML = '';

        if (history.length === 0) {
            historyList.innerHTML = `
                <div class="text-center text-gray-500 py-8 text-sm animate-pulse-slow">
                    历史记录将显示在这里
                </div>
            `;
            return;
        }

        history.forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item bg-gray-50 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-primary';
            historyItem.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="text-sm font-medium">${item.timestamp}</span>
                    <span class="text-xs bg-gray-200 px-2 py-0.5 rounded">${item.strings.length} 个字符串</span>
                </div>
                <div class="text-xs text-gray-600 truncate">${item.strings[0]}${item.strings.length > 1 ? ` 等${item.strings.length}个` : ''}</div>
            `;

            historyItem.addEventListener('click', () => {
                // 点击历史项时复制第一个字符串
                copyToClipboard(item.strings[0], historyItem);
            });

            historyList.appendChild(historyItem);
        });
    }

    // 复制所有结果
    function copyAllResults() {
        const resultItems = resultsList.querySelectorAll('span.font-mono');
        const allText = Array.from(resultItems).map(item => item.textContent).join('\n');

        navigator.clipboard.writeText(allText).then(() => {
            const originalText = copyAllBtn.innerHTML;
            copyAllBtn.innerHTML = '<i class="fa fa-check mr-1"></i> 已全部复制';
            copyAllBtn.classList.remove('bg-gray-200', 'hover:bg-gray-300');
            copyAllBtn.classList.add('bg-green-500', 'hover:bg-green-600');

            setTimeout(() => {
                copyAllBtn.innerHTML = originalText;
                copyAllBtn.classList.remove('bg-green-500', 'hover:bg-green-600');
                copyAllBtn.classList.add('bg-gray-200', 'hover:bg-gray-300');
            }, 2000);
        });
    }

    // 清空结果
    function clearResults() {
        resultsList.innerHTML = '';
        resultsSection.classList.add('hidden');
        strengthIndicator.classList.add('hidden');
    }

    // 清空历史记录
    function clearHistory() {
        if (confirm('确定要清空所有历史记录吗？')) {
            localStorage.removeItem('generatorHistory');
            loadHistory();
        }
    }

    // 切换主题
    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        appBody.classList.toggle('dark');

        if (isDark) {
            themeIcon.classList.remove('fa-moon-o');
            themeIcon.classList.add('fa-sun-o');
            localStorage.setItem('theme', 'dark');
            document.documentElement.classList.add('dark');
        } else {
            themeIcon.classList.remove('fa-sun-o');
            themeIcon.classList.add('fa-moon-o');
            localStorage.setItem('theme', 'light');
            document.documentElement.classList.remove('dark');
        }
    }

    // 保存当前配置
    function saveCurrentConfig() {
        const config = {
            count: parseInt(countInput.value),
            length: parseInt(lengthInput.value),
            includeNumbers: includeNumbers.checked,
            includeLowercase: includeLowercase.checked,
            includeUppercase: includeUppercase.checked,
            includeSymbols: includeSymbols.checked
        };

        localStorage.setItem('generatorConfig', JSON.stringify(config));

        // 显示保存成功提示
        const originalIcon = saveConfigBtn.innerHTML;
        saveConfigBtn.innerHTML = '<i class="fa fa-check"></i>';
        saveConfigBtn.classList.add('bg-green-500');

        setTimeout(() => {
            saveConfigBtn.innerHTML = originalIcon;
            saveConfigBtn.classList.remove('bg-green-500');
        }, 1500);
    }

    // 生成多个随机字符串并显示
    function generateRandomStrings() {
        const count = parseInt(countInput.value);
        const length = parseInt(lengthInput.value);
        const generatedStrings = [];

        // 构建字符集
        let selectedChars = '';
        if (includeNumbers.checked) selectedChars += charSets.numbers;
        if (includeLowercase.checked) selectedChars += charSets.lowercase;
        if (includeUppercase.checked) selectedChars += charSets.uppercase;
        if (includeSymbols.checked) selectedChars += charSets.symbols;

        // 如果没有选择任何字符集，默认使用所有字符集
        if (selectedChars === '') {
            selectedChars = charSets.numbers + charSets.lowercase + charSets.uppercase + charSets.symbols;
            // 自动勾选所有复选框
            includeNumbers.checked = true;
            includeLowercase.checked = true;
            includeUppercase.checked = true;
            includeSymbols.checked = true;
        }

        // 清空之前的结果
        resultsList.innerHTML = '';

        // 生成并显示结果
        for (let i = 0; i < count; i++) {
            const randomString = generateRandomString(length, selectedChars);
            generatedStrings.push(randomString);
            const resultItem = document.createElement('div');
            resultItem.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 transition hover:border-primary transition-theme';
            resultItem.innerHTML = `
                <span class="font-mono break-all">${randomString}</span>
                <button class="copy-btn px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm transition flex items-center transition-theme">
                    <i class="fa fa-copy mr-1"></i> 复制
                </button>
            `;
            resultsList.appendChild(resultItem);

            // 添加复制按钮事件
            const copyBtn = resultItem.querySelector('.copy-btn');
            copyBtn.addEventListener('click', () => copyToClipboard(randomString, copyBtn));
        }

        // 显示结果区域并添加动画
        resultsSection.classList.remove('hidden');

        // 显示密码强度分析（仅对第一个结果）
        if (generatedStrings.length > 0) {
            strengthIndicator.classList.remove('hidden');
            calculatePasswordStrength(generatedStrings[0]);
        }

        // 保存到历史记录
        saveToHistory(generatedStrings);

        // 滚动到结果区域
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // 添加生成按钮点击事件
    generateBtn.addEventListener('click', generateRandomStrings);

    // 添加键盘快捷键 (Ctrl+Enter 或 Cmd+Enter)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            generateRandomStrings();
            e.preventDefault();
        }
    });

    // 同步滑块和输入框
    countSlider.addEventListener('input', () => countInput.value = countSlider.value);
    countInput.addEventListener('input', () => countSlider.value = countInput.value);
    lengthSlider.addEventListener('input', () => lengthInput.value = lengthSlider.value);
    lengthInput.addEventListener('input', () => lengthSlider.value = lengthInput.value);

    // 结果操作按钮事件
    copyAllBtn.addEventListener('click', copyAllResults);
    clearResultsBtn.addEventListener('click', clearResults);

    // 历史记录按钮事件
    clearHistoryBtn.addEventListener('click', clearHistory);

    // 主题切换事件
    themeToggle.addEventListener('click', toggleTheme);

    // 保存配置按钮事件
    saveConfigBtn.addEventListener('click', saveCurrentConfig);
});