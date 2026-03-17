<template>
  <div class="cultivate">
    <div class="cultivation-info">
		<div class="realm-display">
		  当前剧情：
		  <span class="realm-text" v-text="`${levelNamesJuQing(player.levelJuQing)}`" />
		</div>
      <div class="realm-display" style="display:none;">
        当前境界：
        <span class="realm-text" v-text="`${levelNames(player.level)}(${player.reincarnation || 0}转)`" />
      </div>
      <el-progress
        :percentage="cultivationPercentage"
        :format="percentage => `${percentage.toFixed(2)}%`"
        text-inside
        :stroke-width="20"
        status="success"
        class="custom-progress"
      />
    </div>
    <div class="storyText">
      <div class="storyText-box">
        <el-scrollbar ref="scrollbar" always>
          <p v-for="(item, index) in texts" :key="index" v-html="item" />
        </el-scrollbar>
      </div>
    </div>
    <div class="actions">
      <div class="action" v-for="(item, index) in buttonsFor" :key="index">
        <el-button class="item" @click="item.click" :disabled="item.disabled">{{ item.text }}</el-button>
      </div>
    </div>
  </div>
  <el-dialog v-model="showGongfa" :lock-scroll="false" title="购买功法" width="350px">
    <div class="dialog-footer">
      <el-divider>存档相关</el-divider>
      <el-button type="info" class="dialog-footer-button" @click="exportData">导出存档</el-button>
      <el-upload
        action="#"
        class="dialog-upload"
        :http-request="importData"
        :show-file-list="false"
        accept="application/json"
      >
        <el-button type="warning" class="dialog-footer-button">导入存档</el-button>
      </el-upload>
      <el-button type="danger" class="dialog-footer-button" @click="deleteData">删除存档</el-button>
      <el-divider>脚本相关</el-divider>
      <el-upload
        action="#"
        class="dialog-upload"
        :before-upload="scriptBeforeUpload"
        :show-file-list="false"
        accept=".txt,.js"
      >
        <el-button type="danger" class="dialog-footer-button">导入脚本</el-button>
      </el-upload>
      <el-button type="warning" class="dialog-footer-button" @click="deleteScriptData">删除脚本</el-button>
      <el-divider>其他相关</el-divider>
      <!-- <el-button class="dialog-footer-button" @click="sellingEquipmentBox">批量处理</el-button>
      <el-button type="primary" class="dialog-footer-button" @click="copyContent('qq')">官方群聊</el-button>
      <el-button type="success" class="dialog-footer-button" @click="copyContent('url')">开源地址</el-button>
      --><el-divider>当前版本为: {{ ver }}</el-divider>
    </div>
  </el-dialog>
</template>

<script setup>
  import { useRouter } from 'vue-router'
  import { ref, computed, onUnmounted, onMounted } from 'vue'
  import { useMainStore } from '@/plugins/store'
  import equip from '@/plugins/equip'
  import { maxLv, maxLvJuQing,smoothScrollToBottom, levelNames,levelNamesJuQing, gameNotifys } from '@/plugins/game'
  import { ElMessageBox } from 'element-plus'

  const store = useMainStore()
  const router = useRouter()
  const texts = ref([])
  const player = ref(store.player)
  const isStop = ref(false)
  const isStart = ref(false)
  const timerIds = ref([])
  const observer = ref(null)
  const scrollbar = ref(null)
    const showGongfa = ref(false)
  const buttonsFor = computed(() => {
    return [
      { text: '开始剧情', click: () => startCultivate(), disabled: !isStart.value },
      { text: '停止剧情', click: () => stopCultivate(), disabled: !isStop.value },
      { text: '转生突破', click: () => reincarnationBreakthrough() },
      { text: '返回家里', click: () => router.push('/home') }
    ]
  })

  const cultivationPercentage = computed(() => {
    const { cultivationJuQing, maxCultivationJuQing } = player.value
    return Math.min(100, (cultivationJuQing / maxCultivationJuQing) * 100)
  })

  const startCultivate = () => {
    isStart.value = false
    const zs = player.value.reincarnation * 10
    const time = zs >= 200 ? 1000 : 3000 - zs
    const timerId = setInterval(() => {
      if (player.value.cultivationJuQing <= player.value.maxCultivationJuQing) {
        isStop.value = true
        isStart.value = false
        const exp =
          player.value.levelJuQing <= 10
            ? Math.floor(player.value.maxCultivationJuQing / equip.getRandomInt(10, 30))
            : Math.floor(player.value.maxCultivationJuQing / 100)
        texts.value.push(player.value.name+`青云镇外，牧羊山巅，残阳如血泼洒在破败山庙的断梁残瓦上。
			荒草从庙门的石缝里疯长，蛛网缠满了歪斜的木柱，风卷着枯叶撞在斑驳的庙墙上，发出呜咽般的声响，整座破庙像被世界遗忘的孤冢，静得只剩山风的低吟。
在天道系统的指点下，`+player.value.name+`正对着庙前一块布满青苔的磐石挥动拳头。
“砰砰砰”
沉闷的拳声撞碎山野的寂静，拳头一次次砸在粗糙的石面上，震得掌心发麻，磐石旁的粗树不堪反复重击，枝干“咔嚓”一声脆响，轰然断裂，枯枝败叶簌簌落了一地。
 
“不错，刚踏入大罗界，你的肉身就已经踏入练体一层，不愧是本天道选中的人。”脑海中传来飘渺之声，带着俯瞰众生的淡漠，“这个世界弱肉强食，无实力者便如草芥，为求自保，接下来，学习一门相应的功法吧。”
`+player.value.name+`揉了揉发酸的手腕，抬眼望了望暮色四合的山野，不禁询问：“你这里什么功法都有吗？”
 
“自然，只是目前你太弱，灵力微薄，只有踏入金丹境，才会有大量的灵力。
现在学习强大的功法对你而言毫无作用，在这个世界，越强大的功法，越消耗施展者的灵力。
练体境修士灵力本就稀少，若是功法太过强大，你是无法施展出来的。
不过本道已经为你挑选好了几门适合你的功法，施展所需灵力刚好适配你当前境界，进来看看吧。”
 
`+player.value.name+`随即意念一动，脑海中便浮现出数十门各类功法的虚影，只是这功法可并不免费，随意一本，都需要1000道金。
在与天道系统的交流中，`+player.value.name+`大致已经明白，自身系统会给自己发布任务让自己去完成，从而获取道金，有了道金，便可以在系统内购买各种奇珍异宝，甚至是神体、灵根等稀有之物。
也就是说，道金，便是天道系统的基础货币，而系统内更高级强大的东西，则需要通过道玉来购买。
 
“如果有足够道金，我可以全买了都学习吗？”
“回宿主，修士一个大境界只能学习一门功法，比如练体境学习一门，到筑基境学习第二门，金丹境学习第三门，以此类推。
并不能修炼太多功法。不过若是不再喜欢学习了的功法，可以通过遗忘功法去学习新的功法，只是遗忘一次功法需要消耗1万道金。”
 
“这么贵？”`+player.value.name+`不由咂舌，指尖下意识攥紧。好在系统并不算太坑，在自己进入这个世界时，给自己提供了一份新手礼包，里面有着3000道金，足够自己先学习一门功法。
 
`+player.value.name+`思索片刻，选择了一本功法。
【系统提示】：消耗1000道金，习得功法。当前道金：2000
注：功法玩家在进入剧情前便已经根据新手任务买好了，或者可以设计成这个时候弹出进入天道商城功法页面，让玩家自己进去选。
“不错，这功法（简单说一下这功法好处），对你来说正合适，如此聪慧，倒是让本天道放心不少。接下来，再购买一把武器防身吧。”`)
showGongfaConfirm()
 texts.value.push(`
选项一拒绝：不用，我不需要武器
选择二接受：注：如果设计在进入剧情前已经买好就直接显示他买了什么；没有的话这个时候就选择打开系统武器商城，让他自己挑选，消耗1000道金。
【系统提示】：购买武器成功。消耗1000道金。当前道金：1000
 
在有了功法和武器后，`+player.value.name+`心中激荡，再度挥拳砸向磐石，拳风比先前更盛，连腹中翻涌的饥饿感都被抛到了脑后。
系统提示：`+player.value.name+`修为有所精进，增加5年修为。
 
暮色彻底沉落，墨色的夜吞噬了牧羊山的轮廓，只有零星的星子挂在天边，破庙内愈发昏暗，只有风穿过断窗的声响，在空荡的庙堂里来回回荡。

苦修一天的`+player.value.name+`收拳歇息，腹中“咕咕”的鸣叫声格外刺耳，饥饿感如潮水般涌来，这才想起自己已滴水未进整整一日。
 
选择一：下山去附近镇上购买食物
选择二：回到破庙准备休息
 
无论怎么选，玩家都会遇到野狼的袭击，这里仅写在破庙休息的剧情。
 
夜风裹着山涧的湿冷，钻进破庙的每一道缝隙，吹得火堆忽明忽暗，映得断柱的影子在地上扭曲晃动。

`+player.value.name+`靠在冰冷的石墩上，毫无睡意——作为一名睡惯温暖大床的穿越者，这阴森逼仄的破庙，让他浑身发紧，每一根神经都绷着，总觉得暗处有什么东西在窥伺。
 
“系统，你前面说，这个世界的修士都是以灵石作为交易？那我该怎么去获取灵石，我得赚些灵石，明天改去住旅馆。”
 
飘渺的声音再次响起，在寂静的夜里格外清晰：“回宿主，本天道系统自带产业功能，宿主可以进入产业界面购买一处灵田，随后便能源源不断的获取灵石了。”
 
“这种事情怎么不早说？！”`+player.value.name+`一阵无语，腹诽系统藏着掖着，却还是立刻打开产业界面。
（玩家点击打开系统产业，然后在里面购买了一个一级灵田，需要1000道金。灵田会持续产出灵石，需要手动去领取，达到储存上限就不会生产了，领取后会继续生产。）
【系统提示】：购买一级灵田成功。消耗1000道金。当前道金：0
这里玩家可以选择不买灵田，后续剧情没钱买吃的会将他饿死，剧情会失败。
 
在这里和你先提一下，练体境玩家复活需要消耗道金，死亡的玩家是不能参与副本的。当然第一次死亡可以给玩家免费复活一次，但后续都要花费道金。
 
灵田弄完后，`+player.value.name+`刚想开口再问些什么，山野间的风忽然变了调——原本的低吟骤然凝滞，一股浓烈的腥膻味顺着夜风飘进庙门，压得人呼吸一滞。
 
紧接着，一声低沉、沙哑的嘶吼从庙外的荒草里传来，不似兽鸣，倒像死神的低语，贴着地面滚过来，让`+player.value.name+`浑身的汗毛瞬间竖了起来。
 
他猛地抬头，心脏狂跳不止，前世看过的动物世界画面瞬间涌入脑海——是狼，而且绝不是一只温顺的野犬！
 
只见破庙外的黑暗里，两点幽绿的寒芒缓缓亮起，像两盏浸了毒的灯笼，死死钉在`+player.value.name+`身上。

那光芒慢慢移动，踩着荒草的沙沙声越来越近，一头通体灰褐的野狼从阴影里踏出，肩背的肌肉紧绷如弓，獠牙在黑暗中泛着冷光。

每一步都踩得极轻，却带着不容置疑的杀意，一步步踏上破庙的台阶，腥风扑面而来，将`+player.value.name+`牢牢锁在它的视线里，连呼吸都觉得困难。
 
“宿主不用太过担心，这只是一只普通的野狼，你如今的力量足以与它硬撼，接下来，通过文字描述战斗方式去击败他。”
系统提示：
如：缓缓站起身，握住武器，观察野狼的动向，在它扑过来时对准它刺/劈/砸去
 
接下来需要玩家自己去操作，由ai做旁白和判定战斗场面，直到玩家获胜。
 
`+player.value.name+`见野狼庞大的身躯重重砸在地上，抽搐几下便彻底没了气息，那两点幽绿的寒芒彻底熄灭，才长长松了口气，浑身脱力般瘫坐在地。
疲惫感与身上的伤痕同时传来刺痛，而那股直面生死的压迫感，却深深烙进心底，狠狠刺痛了他那颗想要变得更加强大的道心。`)
		
		texts.value.push(`“不错，这功法（简单说一下这功法好处），对你来说正合适，如此聪慧，倒是让本天道放心不少。接下来，再购买一把武器防身吧。”`)
        breakThrough(exp)
        // 10%的概率触发随机事件
        if (Math.random() < 0.1) triggerRandomEvent()
      } else {
        breakThrough(100)
      }
    }, time)
    timerIds.value.push(timerId)
  }

  const triggerRandomEvent = () => {
    const randomEvents = [
      { type: 'resource', name: '灵石', amount: 100, description: '你发现了一堆灵石！' },
	  { type: 'resourcedaojin', name: '道金', amount: 1000, description: '你习得功法！' },
      { type: 'cultivation', name: '顿悟', amount: 500, description: '你突然顿悟，修为大涨！' },
      { type: 'item', name: '丹药', effect: '增加100点修为', description: '你获得了一颗珍贵的丹药！' },
      { type: 'skill', name: '剑法', effect: '增加10%攻击力', description: '你领悟了一门高深剑法！' },
      { type: 'lucky', name: '雷劫', effect: '修为降低10%', description: '你遭遇了雷劫！' }
    ]
    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)]
    texts.value.push(`<span style="color: #E6A23C">${event.description}</span>`)
    switch (event.type) {
      case 'resource':
        player.value.props.money += event.amount
        break
		case 'resourcedaojin':
		  player.value.props.moneyDaoJin -= event.amount
		  break
      case 'cultivation':
        player.value.cultivation += event.amount
        break
      // 增加修为
      case 'item':
        player.value.cultivation += player.value.cultivation * 0.05
        break
      // 减少修为
      case 'lucky':
        player.value.cultivation -= player.value.cultivation * 0.1
        break
      // 增加攻击力
      case 'skill':
        player.value.attack *= 1.1
        break
    }
  }

  const stopCultivate = () => {
    timerIds.value.forEach(id => {
      clearInterval(id)
    })
    timerIds.value = []
    isStart.value = true
    isStop.value = false
  }

  const breakThrough = exp => {
    const reincarnation = player.value.reincarnation ? player.value.reincarnation + 1 : 1
    if (player.value.levelJuQing < maxLvJuQing) {
      if (player.value.cultivationJuQing >= player.value.maxCultivationJuQing) {
        if (player.value.levelJuQing > 10 && player.value.levelJuQing > player.value.taskNum) {
          stopCultivate()
          isStop.value = false
          isStart.value = false
          texts.value.push(
            `当前境界修为已满, `+player.value.name+`需要通过击败<span class="textColor">(${player.value.taskNum} / ${player.value.level})</span>个敌人证道突破`
          )
          return
        }
        player.value.taskNum = 0
        player.value.levelJuQing++
        player.value.points += 3
        player.value.health = player.value.maxHealth
        player.value.maxCultivationJuQing = Math.floor(100 * Math.pow(2, player.value.levelJuQing * reincarnation))
        texts.value.push(`恭喜你突破了！当前剧情：${levelNames(player.value.levelJuQing)}`)
      } else {
        player.value.cultivationJuQing += exp
      }
    } else {
      isStop.value = false
      isStart.value = false
      player.value.levelJuQing = maxLvJuQing
      player.value.maxCultivationJuQing = Math.floor(100 * Math.pow(2, maxLv * reincarnation))
      stopCultivate()
    }
  }
  const showGongfaConfirm = () => {
    let reincarnation = player.value.reincarnation
    reincarnation = reincarnation == 0 ? 1 * 100 : reincarnation * 100
    if (true) {
      const txt ='购买功法需要消耗1000道金, 是否确定要购买功法?'
      ElMessageBox.confirm(txt, '选择功法', {
        center: true,
        cancelButtonText: '不用，我不需要武器',
        confirmButtonText: '选择功法'
      })
        .then(() => {
			show.value = true
          /* player.value.levelJuQing = 0
          player.value.taskNum = 0
          player.value.cultivationJuQing = 0
          player.value.maxCultivationJuQing = 100
          player.value.reincarnation++
          player.value.backpackCapacity += 50 */
          gameNotifys({
            title: '转生提示',
            message: `转生成功, 当前为${player.value.reincarnation}转, 背包总容量增加50`,
            dangerouslyUseHTMLString: true
          })
        })
        .catch(() => {})
    } else {
      gameNotifys({
        title: '未满足购买功法条件',
        message: `境界需要达到<span class="textColor">${levelNamesJuQing(maxLvJuQing)}</span>才能满足转生条件`,
        dangerouslyUseHTMLString: true
      })
    }
  }
  const reincarnationBreakthrough = () => {
    let reincarnation = player.value.reincarnation
    reincarnation = reincarnation == 0 ? 1 * 100 : reincarnation * 100
    if (player.value.levelJuQing == maxLvJuQing) {
      if (player.value.points) {
        gameNotifys({ title: '未满足转生条件', message: `当前还有${player.value.points}境界点未使用, 无法转生` })
        return
      }
      if (player.value.taskNum >= reincarnation) {
        const txt =
          player.value.reincarnation == 0
            ? '转生之后的敌人属性是转生前的百倍<br>转生前请务必确认自己的实力是否足够战胜转生后的对手, 避免卡档后删档重练'
            : '转生操作不可逆, 是否确定要转生?'
        ElMessageBox.confirm(txt, '转生提醒', {
          center: true,
          cancelButtonText: '取消转生',
          confirmButtonText: '立即转生',
          dangerouslyUseHTMLString: true
        })
          .then(() => {
            player.value.levelJuQing = 0
            player.value.taskNum = 0
            player.value.cultivationJuQing = 0
            player.value.maxCultivationJuQing = 100
            player.value.reincarnation++
            player.value.backpackCapacity += 50
            gameNotifys({
              title: '转生提示',
              message: `转生成功, 当前为${player.value.reincarnation}转, 背包总容量增加50`,
              dangerouslyUseHTMLString: true
            })
          })
          .catch(() => {})
      } else {
        gameNotifys({
          title: '未满足转生条件',
          message: `需要通过击败<span class="textColor">(${player.value.taskNum} / ${reincarnation})</span>个敌人证道转生`,
          dangerouslyUseHTMLString: true
        })
      }
    } else {
      gameNotifys({
        title: '未满足转生条件',
        message: `境界需要达到<span class="textColor">${levelNamesJuQing(maxLvJuQing)}</span>才能满足转生条件`,
        dangerouslyUseHTMLString: true
      })
    }
  }

  const setupObserver = () => {
    const element = scrollbar.value?.wrapRef
    if (element) {
      observer.value = new MutationObserver(() => smoothScrollToBottom(element))
      observer.value.observe(element, { subtree: true, childList: true })
    }
  }

  const stopObserving = () => {
    if (observer.value) {
      observer.value.disconnect()
      observer.value = null
    }
  }

  onMounted(() => {
    startCultivate()
    setupObserver()
  })

  onUnmounted(() => {
    stopCultivate()
    stopObserving()
  })
</script>

<style scoped>
  .cultivate {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
  }

  .cultivation-info {
    width: 100%;
    margin-bottom: 20px;
  }

  .custom-progress {
    width: 100%;
  }

  .realm-display {
    margin-bottom: 10px;
    font-size: 16px;
    text-align: center;
  }

  .realm-text {
    color: var(--el-color-primary);
    font-weight: bold;
  }

  .storyText {
    width: 100%;
  }

  .storyText-box {
    max-height: 300px;
    overflow-y: auto;
    padding: 10px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    margin-bottom: 20px;
    width: 100%;
    box-sizing: border-box;
  }

  .actions {
    width: 100%;
  }

  .action {
    width: calc(25% - 10px);
  }

  .item {
    width: 100%;
  }

  .event-text {
    color: #e6a23c;
    font-weight: bold;
  }

  @media (max-width: 768px) {
    .action {
      width: calc(50% - 10px);
    }
  }
</style>
