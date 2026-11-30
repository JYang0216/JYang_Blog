STM32 是很多嵌入式工程师的第一块 32 位 MCU。这篇文章记录从零搭建开发环境到点亮第一个 LED 的完整流程，尽量把每一步的原理也讲清楚。

## 工具链选择

常见组合有三种：

| 组合 | 特点 | 适合场景 |
| --- | --- | --- |
| Keil MDK | 生态成熟，调试方便 | 商业项目、习惯传统 IDE |
| STM32CubeIDE | 免费，集成 CubeMX | 个人学习、全流程开发 |
| VS Code + GCC | 轻量，可脚本化 | 追求效率的开发者 |

下面以 **STM32CubeMX + Keil MDK** 为主线，另外两种思路基本一致。

## 第一步：安装与准备

1. 安装 Keil MDK，并安装 STM32 器件支持包（Pack Installer）
2. 安装 STM32CubeMX（用于图形化生成初始化代码）
3. 准备一块开发板与 ST-Link / DAP-Link 调试器

安装完成后，在 Keil 的 Pack Installer 中确认目标芯片系列（如 STM32F1xx）已安装。

## 第二步：用 CubeMX 创建工程

1. 新建工程，搜索并选择你的具体型号
2. 配置 **RCC**：外部晶振 HSE 选择 Crystal/Ceramic Resonator
3. 配置 **SYS**：Debug 选择 Serial Wire
4. 配置时钟树：常见 F103 系列主频设为 72 MHz
5. 配置 GPIO：把板载 LED 对应引脚设为 `GPIO_Output`
6. 在 Project Manager 中选择 **MDK-ARM**，生成代码

生成后的工程已经包含 HAL 初始化代码，直接打开即可编译。

## 第三步：写第一个闪烁程序

在 `main.c` 的 `while (1)` 中加入：

```c
/* USER CODE BEGIN WHILE */
while (1)
{
    HAL_GPIO_TogglePin(LED_GPIO_Port, LED_Pin);
    HAL_Delay(500);   /* 500 ms */
}
/* USER CODE END WHILE */
```

注意：所有自定义代码都写在 `USER CODE BEGIN/END` 之间，这样重新生成代码时不会被覆盖。

## 第四步：编译与下载

1. Keil 中按 `F7` 编译
2. 在 Options → Debug 中选择 ST-Link Debugger
3. 按 `F8` 下载到芯片
4. 复位后观察 LED 是否闪烁

如果 LED 不亮，按顺序排查：

- 引脚编号是否与原理图一致
- 输出电平是否与 LED 接法匹配（共阳/共阴）
- 时钟配置是否下载成功（可在调试器中读寄存器确认）

## 常见问题

### 程序下载后不运行

检查 `BOOT0` 引脚电平，以及是否勾选了 **Reset and Run**。

### 重新生成代码后自己的代码丢了

说明代码写在 `USER CODE` 区域之外。CubeMX 只会保留标记区域内的内容。

### 串口打印乱码

通常是波特率不匹配。确认 `HAL_UART_Init` 中的波特率与串口助手设置一致，同时检查系统时钟是否真的配置成功。

## 小结

第一次点灯顺利之后，建议按这个顺序继续练习：

1. 按键输入（GPIO 输入、消抖）
2. 串口收发（中断 / DMA）
3. 定时器（PWM、输入捕获）
4. ADC 采样
5. 外部中断与优先级

每个外设都先用 CubeMX 配置跑通，再回头读参考手册理解寄存器层面的行为，进步会非常快。
