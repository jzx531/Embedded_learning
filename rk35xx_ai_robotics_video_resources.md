# RK35xx 端侧 AI、具身智能与嵌入式音视频学习资料

整理日期：2026-12-04。面向你现有的 **KICKPI RK3568、ARM64 Linux/Ubuntu、C/C++ 与 STM32** 学习路线。

本文收集 B 站、YouTube 视频、源码和配套教程，并按“先在当前板子做出来，再向机器人扩展”组织。这里只进行了网页、视频元数据和源码目录核对，没有在你的开发板上复现或测量性能。

## 1. 最建议先看的六组资料

| 顺序 | 目标 | 视频入口 | 配套源码/文字 | 在 RK3568 上的意义 |
|---|---|---|---|---|
| 1 | 跑通自己的 YOLOv8 模型 | [RK3568 全流程](https://www.bilibili.com/video/BV1RB97YEEGx/) | [官方 Model Zoo](https://github.com/airockchip/rknn_model_zoo)、[野火 YOLOv8 教程](https://doc.embedfire.com/linux/rk356x/Ai/zh/latest/lubancat_ai/example/yolov8.html) | 与你已有的 YOLOv8 C++ 代码学习直接衔接 |
| 2 | 理解硬件编解码 | [RK3568 MPP 解码讲解](https://www.bilibili.com/video/BV1w9k8YqEDU/) | [Rockchip MPP](https://github.com/rockchip-linux/mpp) | 学会把文件/相机/网络视频送入解码器 |
| 3 | 把摄像头变成网络视频源 | [USB 视频转 RTSP](https://www.bilibili.com/video/BV1seDzYDEqc/) | [FFmpeg Rockchip](https://github.com/nyanmisaka/ffmpeg-rockchip)、[ZLMediaKit](https://github.com/ZLMediaKit/ZLMediaKit) | 视频面向 RK3588，作者说明可适配 RK3566/3568，仍需替换相关库 |
| 4 | 做成一个完整 C++ 工程 | 上述三组搭配阅读 | [RK3568 Edge AV Gateway](https://github.com/cccoddad/rk3568-edge-av-gateway) | 研究采集、推理、编码、推流、配置和恢复，而不止单张图推理 |
| 5 | 增加语音交互 | [小智 Linux 演示](https://www.bilibili.com/video/BV17nXNYJE5P/) | [小智 RK3568 适配](https://github.com/Yinyifeng18/xiaozhi-linux-rk3568)、[sherpa-onnx RKNN 文档](https://k2-fsa.github.io/sherpa/onnx/rknn/index.html) | 前者侧重联网语音终端，后者适合离线语音指令 |
| 6 | 从视觉终端升级为机器人 | [鱼香 ROS2](https://www.bilibili.com/video/BV19U4y1n7CQ/)、[YouTube 移动机器人总览](https://www.youtube.com/watch?v=OWeLUSzxMsw) | [动手学 ROS2](https://fishros.com/d2lros2/)、[OriginBot](https://github.com/guyuehome/originbot) | 学习 Linux 感知、ROS 消息、MCU 控制与反馈闭环 |

**对你最划算的主线：RK3568 摄像头 → RKNN 检测 → MPP 编码 → RTSP/Web 预览 → 事件记录；随后接 STM32 做视觉跟随。** 不建议一开始同时做大模型、SLAM、机械臂和多路音视频。

## 2. 如何理解链接的核对程度

- **视频元数据核对**：通过 B 站站内搜索或公开视频接口核对标题、UP 主；部分条目进一步查看简介。不表示已经完整观看，也不表示教程每一步当前仍可用。
- **源码配套**：只有作者页面明确关联的仓库才称“作者关联源码”。其他源码是实现相同方向的推荐材料，不能据此认定视频作者使用了它。
- **YouTube 链接**：本次直接访问 YouTube 失败。下面三条实际视频 ID 来自作者教程网页的嵌入地址；另列的搜索链接只是检索入口，不冒充已核实的某一集教程。
- **演示与教程**：一分钟成果展示不能替代编译、接线、部署教程；“已开源”的视频标题也不能代替实际源码地址核对。
- 视频标题中的帧率、4K/8K 等属于作者描述，不是本机实测，也不自动适用于所有 RK35xx。

## 3. B 站：端侧视觉 AI / RKNN

### 3.1 优先看直接面向 RK3568 的内容

| 视频 | UP 主 / 时长 | 类型 | 学什么、需要留意什么 |
|---|---|---|---|
| [Yolov8自训练模型部署RK3568全流程](https://www.bilibili.com/video/BV1RB97YEEGx/) | W_CS2 / 56:28 | 操作教程 | 训练、模型转换、上板验证的整体过程；适合作为第一条主线 |
| [RK3568之YOLOV5处理MIPI摄像头进行AI识别](https://www.bilibili.com/video/BV1zDEKz7EaX/) | Z哥嵌入式 / 42:43 | 操作讲解 | 摄像头数据与推理链衔接；MIPI 的 ISP、设备节点及媒体拓扑依赖板卡 BSP |
| [在RK3566(泰山派)上部署yolo11n模型](https://www.bilibili.com/video/BV1seV5zYEAK/) | ね-ね / 23:35 | 操作教程 | 了解较新模型导出、量化与部署；RK3566 与 RK3568 接近，但不能照搬镜像和设备配置 |
| [kickpi，rk3568，yolov5，20帧](https://www.bilibili.com/video/BV1YvrUYBEZ5/) | chino_cocoa / 00:56 | 效果演示 | 与你的板卡品牌接近，可观察展示形式；不是可直接复现的完整教程，也不作为帧率承诺 |
| [基于RK3568/RK3588开发板的AI图像识别方案](https://www.bilibili.com/video/BV1G54y1A7nf/) | 北京迅为电子 / 02:17 | 方案演示 | 了解厂商 AI 相机方案的组成，真正部署仍看 SDK 和源码 |

**第一条视频有作者勘误：** 简介说明片中对 `dataset.txt` 的用途存在误解。量化校准数据列表、量化开关和最终测试图片应分清，以当前官方 `convert.py` 和 README 为准。不要把“只有一张演示测试图”的流程当成充分的 INT8 校准与精度评估。

### 3.2 RK3588 教程：用于学习方法，部署参数重新适配

| 视频 | UP 主 / 时长 | 推荐用途 |
|---|---|---|
| [YOLOv8 训练→RK3588 部署全流程（一）：环境搭建、数据集、模型训练](https://www.bilibili.com/video/BV1fPjM68E5y/) | Araon翰 / 31:51 | 补训练与数据集准备；不要直接拿 RK3588 的 RKNN 模型在 RK3568 上运行 |
| [同系列（二）：PT 导出 ONNX](https://www.bilibili.com/video/BV1Zhj36BEYT/) | 以页面当前信息为准 | 补模型导出与部署接口概念；转换目标仍应设为 RK3568 |

配套推荐源码与网页：

1. [RKNN Toolkit2](https://github.com/airockchip/rknn-toolkit2)：PC 端模型加载、转换、量化、评估；板端 Lite2/Runtime 的分工也在这里查。
2. [RKNN Model Zoo](https://github.com/airockchip/rknn_model_zoo)：优先学官方 `examples/yolov8`，再扩展分割、姿态和其他模型。
3. [Model Zoo 中文编译环境指南](https://github.com/airockchip/rknn_model_zoo/blob/main/docs/Compilation_Environment_Setup_Guide_CN.md)：补工具链、依赖和部署基础。
4. [野火嵌入式 AI 总教程](https://doc.embedfire.com/linux/rk356x/Ai/zh/latest/)：中文资料主入口，包含环境与模型示例。
5. [野火 YOLOv8 章节](https://doc.embedfire.com/linux/rk356x/Ai/zh/latest/lubancat_ai/example/yolov8.html)：适合对照官方示例逐步操作；厂商板卡步骤需调整。
6. [airockchip/ultralytics_yolov8](https://github.com/airockchip/ultralytics_yolov8)：野火教程关联的模型导出材料；注意其分支与上游 Ultralytics 版本差异。
7. [Qengineering/YoloV8-NPU](https://github.com/Qengineering/YoloV8-NPU)：明确面向 RK3566/3568/3588 的社区 C++ 工程；适合作为第二种实现对照，版本匹配优先参考官方。
8. [鲁班猫 RK 示例源码](https://github.com/LubanCat/lubancat_rk_code_storage)：查外设和应用例程；不是你 KICKPI 系统的替代 BSP。

### 3.3 建议你按这个顺序读 YOLOv8 源码

| 顺序 | 源码入口 | 必须回答的问题 |
|---|---|---|
| 1 | [`examples/yolov8/README.md`](https://github.com/airockchip/rknn_model_zoo/tree/main/examples/yolov8) | 目标芯片、模型来源、输入尺寸、依赖、运行参数是什么？ |
| 2 | [`python/convert.py`](https://github.com/airockchip/rknn_model_zoo/blob/main/examples/yolov8/python/convert.py) | 目标平台和量化在哪里设置？校准图片列表何时使用？ |
| 3 | [`cpp/main.cc`](https://github.com/airockchip/rknn_model_zoo/blob/main/examples/yolov8/cpp/main.cc) | 图片读取、模型初始化、推理、画框、资源释放如何串起来？ |
| 4 | [`cpp/rknpu2/yolov8.cc`](https://github.com/airockchip/rknn_model_zoo/blob/main/examples/yolov8/cpp/rknpu2/yolov8.cc) | tensor 属性、letterbox、输入绑定、执行与输出回收如何对应？ |
| 5 | [`cpp/postprocess.cc`](https://github.com/airockchip/rknn_model_zoo/blob/main/examples/yolov8/cpp/postprocess.cc) | 量化输出如何处理？DFL、置信度筛选、NMS、坐标还原分别在哪里？ |
| 6 | [`cpp/rknpu2/yolov8_zero_copy.cc`](https://github.com/airockchip/rknn_model_zoo/blob/main/examples/yolov8/cpp/rknpu2/yolov8_zero_copy.cc) | 正确性跑通后，再研究内存绑定、stride 和缓冲区生命周期 |

学习产物：一张输入输出关系图、一份 tensor 属性记录、一组固定图片上的检测结果，以及预处理/推理/后处理耗时。不要只提交一张识别截图。

## 4. B 站：语音交互与轻量多模态

| 视频 | UP 主 / 时长 | 类型与适用范围 |
|---|---|---|
| [韦东山团队 Linux AI 小智方案介绍](https://www.bilibili.com/video/BV17nXNYJE5P/) | 韦东山 / 以视频页时长为准 | RK3568 适配仓库 README 明确关联；方案介绍与演示，不等于完整免费课程 |
| [在 RK3588 上部署 Zipformer 中英双语语音识别模型](https://www.bilibili.com/video/BV1dLCQBLEVj/) | lxmyzzs / 22:27 | 语音模型部署参考；RK3568 是否适用需按所选模型和转换文档另查 |
| [RK3588 跑 wav2vec2：ONNX CPU 与 RKNN NPU 对照](https://www.bilibili.com/video/BV1T21VzEEDr/) | 岩学长 / 04:00 | 对照思路参考，不能把 RK3588 的加速效果直接移用于 RK3568 |

推荐配套：

- [100askTeam/xiaozhi-linux](https://github.com/100askTeam/xiaozhi-linux)：客户端核心源码；主仓库不包含所有板卡 BSP 与依赖。
- [小智板卡适配列表](https://github.com/100askTeam/xiaozhi-linux-SupportList)：先确认具体板卡支持范围。
- [RK3568 社区适配源码](https://github.com/Yinyifeng18/xiaozhi-linux-rk3568)：先读 `sound_app/record.cpp` → `sound_app/opus.cpp` → `control_center/websocket_client.cpp` → GUI。
- [小智服务端](https://github.com/xinnan-tech/xiaozhi-esp32-server)：可在 PC 部署服务端；客户端和服务端的协议版本需要对齐。
- [sherpa-onnx 源码](https://github.com/k2-fsa/sherpa-onnx)、[RKNN 官方使用文档](https://k2-fsa.github.io/sherpa/onnx/rknn/index.html)：适合离线识别、关键词、合成等组件学习；并非所有模型都支持 RKNN。
- [OpenVoiceStream](https://github.com/Seeed-Solution/openvoicestream)：学习会话、打断和语音应用分层；主要 Rockchip 目标为 RK3588/RK3576，RK3568 不能默认整套即用。

你现有的触摸屏适合做语音状态、字幕和设备控制面板。第一版建议只做“开始录像、停止录像、拍照、查询状态”等固定命令，避免先依赖大模型来控制执行器。联网对话不等于端侧离线 AI，只有聊天界面也不等于具身智能。

## 5. B 站：ROS2、机器人与具身智能基础

### 5.1 真正适合打基础的课程

| 视频 | 配套资料 | 如何用在当前板子 |
|---|---|---|
| [鱼香 ROS2 教学视频](https://www.bilibili.com/video/BV19U4y1n7CQ/) | [动手学 ROS2 网页](https://fishros.com/d2lros2/)、[课程仓库](https://github.com/fishros/d2l-ros2)、[ros2_town 示例](https://github.com/fishros/ros2_town) | 先学节点、话题、服务、参数、launch、TF；仿真放 PC，硬件节点逐步搬到 RK3568 |
| [鱼香 Nav2 移动机器人导航](https://www.bilibili.com/video/BV1Ef4y1P7wt/) | 同上；[Nav2 官方文档](https://docs.nav2.org/) | 在底盘控制、里程计、TF、传感器正常后学习，不以“启动成功”代替导航验证 |
| [两步完成 ROS2 上 YOLO 测试，兼容 RK3588 等后端](https://www.bilibili.com/video/BV1Af421q7Ve/) | 视频简介/作者仓库以页面为准；模型基础另看官方 RKNN | 学视觉结果如何接 ROS2；本次未核实其完整源码地址，不视作 RK3568 即装即用教程 |

ROS2 版本应匹配系统：Ubuntu 22.04 常用 Humble，Ubuntu 24.04 常用 Jazzy。先检查你当前系统，不因教程使用另一版就直接替换整套系统。

### 5.2 用来理解成果形态的演示

| 视频 | UP 主 / 时长 | 借鉴点与边界 |
|---|---|---|
| [立创泰山派 RK3566 ROS 小车演示](https://www.bilibili.com/video/BV1UpgKeUEjG/) | 连改名的硬币都没有了 / 02:57 | 接近 RK3568 性能档位；本次仅核对演示入口，未核实整套源码 |
| [RK3588 跑 ROS2 Humble Nav2 自动导航](https://www.bilibili.com/video/BV1UChozMENU/) | starROSch / 05:36 | 观察导航与机器人数据流；不是从零课程 |
| [RK3588、MID360、Fast-LIO2 户外建图](https://www.bilibili.com/video/BV1S7AfejE4Q/) | 视觉动力机器人 / 03:02 | 了解激光雷达/IMU SLAM 形态；额外硬件和计算需求较高 |
| [RK3588 ROS2 机器人综合演示系统](https://www.bilibili.com/video/BV1X3gW6EE3E/) | 武汉万象奥科 / 01:24 | 系统集成参考，不能单凭演示判断源码公开范围 |
| [鲁班猫4 RK3588S ROS机器人](https://www.bilibili.com/video/BV1bj411n722/) | WHEELTEC / 01:00 | 产品结构参考，不当作完整免费教程 |

### 5.3 真正值得下载阅读的机器人源码

| 工程 | 公开内容与入口 | 对 RK3568 的改造 |
|---|---|---|
| [OriginBot 机器人端](https://github.com/guyuehome/originbot) | 先读 `originbot_base/src/originbot_base.cpp`，再读导航与跟随包 | 保留 ROS 消息和底盘协议，将 RDK/BPU 视觉部分替换为 RKNN |
| [OriginBot PC 端](https://github.com/guyuehome/originbot_desktop) | 机器人模型、RViz、仿真与相关工具 | 优先在 PC 学 TF/URDF 和可视化，注意旧 ROS/仿真版本 |
| [OriginBot STM32 控制器](https://github.com/guyuehome/originbot_controller) | `source/` 中有实际 MCU 工程，学习协议、运动控制和 PID | 和你已有 STM32 基础结合；接线、电机与参数按实际硬件调整 |
| [RK3588＋STM32 ROS2 SLAM Robot](https://github.com/WayV5/RK3588-STM32-ROS2-SLAM-Robot) | `app/src/robot_can_gateway/`、`robot_ai/`、`stm32/prj/Core/Src/` | 改为 RK3568 模型与依赖；核实 CAN 引出和收发器；复制分发前确认完整授权 |
| [articubot_one](https://github.com/joshnewans/articubot_one) | 下节 YouTube 课程对应的机器人配置/示例工程 | 非 RK35xx 专用，适合迁移 ROS、相机、TF 和底盘接口概念 |

适合你的最小具身项目是：**目标识别 → 目标偏移量 → ROS2 速度指令 → 串口/CAN → STM32 电机控制 → 编码器反馈 → 丢失目标时停车**。它比单纯运行识别程序更接近机器人系统，也比一开始做大规模 VLA 更可控。

## 6. B 站：V4L2 / MPP / RGA / FFmpeg / RTSP

| 视频 | UP 主 / 时长 | 学习重点 |
|---|---|---|
| [rk3568平台上的mpp移植](https://www.bilibili.com/video/BV11JApeuE3L/) | 学嵌入式音视频找平哥 / 17:04 | MPP 编译、库与头文件、运行依赖；对照官方仓库版本 |
| [RK3568之MPP的解码模块讲解](https://www.bilibili.com/video/BV1w9k8YqEDU/) | Z哥嵌入式 / 24:40 | 解码器输入输出、packet/frame、缓存和流程 |
| [已开源：rk3588的mpp相关说明](https://www.bilibili.com/video/BV1QgSKYPECt/) | 橘子搞AI视觉 / 14:36 | MPP 使用与显示相关说明；简介明确提到 RK3566/3568 适配需要替换包文件 |
| [已开源：在RK3588上实现USB视频转RTSP](https://www.bilibili.com/video/BV1seDzYDEqc/) | 橘子搞AI视觉 / 06:23 | 最贴近“相机→编码→网络输出”的短教程；简介同样说明可适配 RK3566/3568 |
| [RK3568 rkmpp FFmpeg7.1 音视频开发](https://www.bilibili.com/video/BV1iKbaz6EgT/) | 程序员陈超 / 07:10 | FFmpeg 与硬件编解码结合；标题中的 4K60 不能直接当成本机编码能力 |
| [FFmpeg拉流、MPP硬解、YOLO检测与NPU分配](https://www.bilibili.com/video/BV1pQjuz4EB3/) | EasyAI智能监控 / 02:08 | RK3588 效果演示；可学管线拆分，不能照搬其多核 NPU 设置 |
| [rk3588 硬编码rtsp推流](https://www.bilibili.com/video/BV1Lf42117uD/) | icetdpl / 01:20 | 效果演示，结合下列源码学习实际实现 |

其中两条标题为“已开源”的视频，本次确认了作者简介中的适配说明，但**没有取得其具体源码仓库地址**。下列仓库是另行核实的学习材料，不冒充视频原工程。作者正式系列课程与公开视频也应区分。

### 6.1 音视频源码与文字教程对照表

| 环节 | 源码 / 教程 | 优先阅读内容 |
|---|---|---|
| Linux 视频采集 | [V4L2 内核用户态 API 文档](https://docs.kernel.org/userspace-api/media/v4l/v4l2.html) | capability、格式、缓冲队列、mmap、DQBUF/QBUF、时间戳 |
| 硬件编解码 | [rockchip-linux/mpp](https://github.com/rockchip-linux/mpp) | `test/mpi_dec_test.c` → `test/mpi_enc_test.c`；先运行官方测试，再封装自己的 C++ 接口 |
| 缩放、色彩转换 | [airockchip/librga](https://github.com/airockchip/librga)、[RGA 中文开发指南](https://github.com/airockchip/librga/blob/main/docs/Rockchip_Developer_Guide_RGA_CN.md) | RGB/NV12、stride、地址/FD 导入、格式和同步；硬件约束以当前版本文档为准 |
| 编解码与封装工具 | [FFmpeg Rockchip](https://github.com/nyanmisaka/ffmpeg-rockchip)、[项目 Wiki](https://github.com/nyanmisaka/ffmpeg-rockchip/wiki) | `h264_rkmpp`、`hevc_rkmpp`、`scale_rkrga`，先验证命令行再读源码 |
| 通用 FFmpeg 基础 | [FFmpeg 文档](https://ffmpeg.org/documentation.html) | demux/decode/encode/mux、PTS/DTS、码率、GOP、流复制与转码区别 |
| RTSP/WebRTC 服务 | [ZLMediaKit](https://github.com/ZLMediaKit/ZLMediaKit)、[项目 Wiki](https://github.com/ZLMediaKit/ZLMediaKit/wiki) | `server/main.cpp`、`api/include/`、HTTP API、流注册/注销和协议转换 |
| 完整板端工程 | [RK3568 Edge AV Gateway](https://github.com/cccoddad/rk3568-edge-av-gateway) | `src/app/application.cpp` → `src/capture/` → `src/media/` → `src/output/` |
| 工程验证方法 | [网关性能记录](https://github.com/cccoddad/rk3568-edge-av-gateway/blob/main/docs/BENCHMARKS.md)、[工程笔记](https://github.com/cccoddad/rk3568-edge-av-gateway/blob/main/docs/ENGINEERING-NOTES.md) | 学测试条件和证据组织方式；上游测试数据不能直接写入自己的成果 |

网关上游使用 Buildroot，迁到你的 Ubuntu 要重建依赖并调整设备、库路径和服务管理。FFmpeg Rockchip 依赖合适的 Rockchip BSP 驱动/用户态库；“都是 Linux 6.1”不足以证明兼容。不要为了复现媒体项目直接覆盖当前可用的桌面图形库。

## 7. YouTube：已核对实际视频的课程

下面三条均来自 **Articulated Robotics 作者教程网页中的 YouTube 嵌入链接**，不是凭关键词猜测的 ID。该课程主要讲通用 ROS2 移动机器人，不是 RK35xx 专用部署课。这里核实的是作者网页和视频引用关系，YouTube 当前地区可播放性未能直连确认。

| 课程主题 | YouTube | 作者文字教程 | 学到什么 |
|---|---|---|---|
| 移动机器人项目总览 | [观看视频](https://www.youtube.com/watch?v=OWeLUSzxMsw) | [Project overview](https://articulatedrobotics.xyz/tutorials/mobile-robot/project-overview/) | 把主机、底盘、传感器、供电与 ROS 软件结构放在一起理解 |
| URDF 机器人概念模型 | [观看视频](https://www.youtube.com/watch?v=BcjHyhV0kIs) | [Concept URDF](https://articulatedrobotics.xyz/tutorials/mobile-robot/concept-design/concept-urdf/) | 建模、坐标系和可视化；后续相机/雷达/底盘 TF 的基础 |
| 机器人摄像头接入 | [观看视频](https://www.youtube.com/watch?v=A3nw2M47K50) | [Camera](https://articulatedrobotics.xyz/tutorials/mobile-robot/hardware/camera/) | 相机数据进入 ROS 的方法；再衔接 RKNN 检测与网络视频 |

课程源码：[joshnewans/articubot_one](https://github.com/joshnewans/articubot_one)。频道：[Articulated Robotics](https://www.youtube.com/c/ArticulatedRobotics)。官方 ROS2 基础练习另看 [ros2/demos](https://github.com/ros2/demos) 和 [ROS2 官方文档入口](https://docs.ros.org/)。

**迁移建议：** 按教程学 URDF、TF、相机节点和控制接口；教程里的主机安装、GPIO、电机板连接与 RK3568 BSP 无关，逐项替换，不能原样照搬。

### 7.1 RK35xx 专项 YouTube 检索入口

以下链接是**搜索页**，本次没有核实其中某一条具体视频及源码，因此不计入“已确认教程”。保留它们方便你在可访问 YouTube 的网络中继续挑选。

| 方向 | 检索入口 | 筛选标准 |
|---|---|---|
| RK3568 NPU / YOLO | [RK3568 RKNN YOLO tutorial](https://www.youtube.com/results?search_query=RK3568+RKNN+YOLO+tutorial) | 优先带 Toolkit2/Runtime 版本、转换命令和源码链接的长教程 |
| RK3588 模型部署方法 | [RK3588 RKNN YOLOv8 deployment](https://www.youtube.com/results?search_query=RK3588+RKNN+YOLOv8+deployment+tutorial) | 只迁移方法；必须重转 RK3568 模型，不照搬吞吐和多核配置 |
| Rockchip 媒体加速 | [Rockchip MPP FFmpeg RTSP tutorial](https://www.youtube.com/results?search_query=Rockchip+MPP+FFmpeg+RTSP+tutorial) | 看是否说明 BSP、MPP/RGA 版本、设备节点、输入格式及编码/解码方向 |
| 机器人视觉与端侧 AI | [ROS2 Rockchip RK3588 vision robot](https://www.youtube.com/results?search_query=ROS2+Rockchip+RK3588+vision+robot+tutorial) | 优先可找到 ROS 包、launch、模型和 MCU 协议的工程 |

## 8. Gitee 与中文资料补充

这些入口方便查中文说明或在 GitHub 不便访问时尝试使用，但不能假定镜像与 GitHub 的分支和提交完全同步。

| 项目 | Gitee | GitHub 主入口 / 用途 |
|---|---|---|
| ZLMediaKit | [xia-chu/ZLMediaKit](https://gitee.com/xia-chu/ZLMediaKit) | [GitHub](https://github.com/ZLMediaKit/ZLMediaKit)：C++ 流媒体服务；源码获取时还需注意子模块 |
| WVP-GB28181-pro | [pan648540858/wvp-GB28181-pro](https://gitee.com/pan648540858/wvp-GB28181-pro) | [GitHub](https://github.com/648540858/wvp-GB28181-pro)：平台端设备/视频管理，建议先放 PC |
| OriginBot | [机器人端](https://gitee.com/guyuehome/originbot)、[PC端](https://gitee.com/guyuehome/originbot_desktop)、[控制器](https://gitee.com/guyuehome/originbot_controller) | 上游资料提供的镜像入口；此前访问受限，本次不保证可用和同步，以 GitHub 源码为准 |

WVP 是管理平台，不是 RK3568 采集驱动；接入已有 RTSP 流与实现完整 GB28181 设备端也不同。ZLMediaKit/WVP 的商业版功能不自动包含在开源源码中。复制分发时阅读完整 LICENSE，不能只看徽章。

## 9. 推荐学习路线：八周做出一个能展示的工程

每周按约 8～12 小时估计，可按实际基础调整。前四周不需要买机器人底盘；第七周之后有硬件再进入运动控制。

| 周次 | 看什么 | 阅读/实现重点 | 本周验收 |
|---|---|---|---|
| 第1周 | RK3568 YOLOv8 视频、野火 YOLOv8、官方 README | PC 转换环境与板端 Runtime 分开；固定模型、固定图片 | 在 RK3568 上得到可重复的检测输出；记录系统/驱动/SDK/模型版本 |
| 第2周 | 官方 C++ 示例与后处理 | `main.cc` → `yolov8.cc` → `postprocess.cc`；画输入输出关系 | 能解释量化、letterbox、DFL、NMS；输出分阶段耗时 |
| 第3周 | V4L2 文档、MPP 移植/解码视频 | 先采集存图，再独立测试编码/解码；分清 MJPEG、NV12、RGB | 连续采集稳定；记录分辨率、帧率、stride、时间戳和失败原因 |
| 第4周 | USB→RTSP 视频、FFmpeg Rockchip、ZLM | 单路编码推流；先不接 AI，验证传输链 | PC 可播放；断开接收端不拖死采集；统计重连行为 |
| 第5周 | Edge AV Gateway 代码 | 接入检测、画框、队列、丢帧和退出流程 | 做到采集→检测→编码→预览；测端到端延迟与队列深度 |
| 第6周 | 小智或 sherpa-onnx 二选一 | 从固定 WAV/音频采集开始，做少量语音命令 | 语音开始/停止录像或截图；明确是本地识别还是云端识别 |
| 第7周 | 鱼香 ROS2、YouTube 总览/URDF/相机 | 节点、topic、TF；把检测结果与设备状态发布出去 | PC 可视化相机与目标消息；板端进程可独立重启 |
| 第8周 | OriginBot、RK3588＋STM32 工程 | 串口/CAN 协议、MCU 控制和反馈；缺底盘可先用模拟执行器 | 做目标跟随或巡检演示；验证丢目标停车、通信超时和异常恢复 |

最终建议保留这些证据：固定测试视频与模型；CPU/RSS/温度；处理吞吐和输入帧率分别统计；预处理/推理/后处理/编码耗时；端到端 P50/P95；断流、设备断连与恢复记录。不要把某次推理耗时的倒数直接写成系统 FPS。

## 10. 看教程时最容易踩的兼容性问题

1. **RK35xx 不是一个统一运行目标。** RK3566/3568 的经验较接近；RK3576/3588 的 NPU 配置、编码规格和性能不能直接套用。模型转换目标、驱动与运行库要匹配。
2. **板端不承担所有开发环节。** 模型训练/转换优先放受支持的 PC Linux 环境；RK3568 跑部署程序。WSL 的 x86_64 交叉编译产物不能直接在 WSL 执行，ARM64 二进制应传到板子运行。
3. **Ubuntu 版本不等于厂商 SDK 已兼容。** Python wheel、glibc、编译工具链、内核驱动和厂商媒体库要分别核对；不能仅凭 Ubuntu 24.04 就认为所有 NPU 包可安装。
4. **硬件加速与零拷贝分别验证。** 先 CPU/普通内存做正确性基线，再接 RGA/MPP/共享缓冲区；有 DMA-BUF 或 zero-copy 示例不等于你的整条管线已经零拷贝。
5. **机器人要有反馈闭环。** 相机识别＋发送运动命令只是起点，还要有 MCU 状态、超时处理、停车与目标丢失策略。语音聊天不是完整机器人控制系统。
6. **区分免费内容、课程宣传和公开源码。** 部分 UP 有付费系列；上面的免费公开视频不意味着其全部工程免费。先确认仓库、构建入口、模型/权重和许可，再投入学习。

更多工程源码范围和移植边界可对照同目录的 [RK3568 具身智能与音视频项目调研](rk3568_embodied_audio_video_projects.md)。本文侧重“视频怎么选、源码怎么接、先学什么”，前一份文档侧重“工程实际公开了什么”。
