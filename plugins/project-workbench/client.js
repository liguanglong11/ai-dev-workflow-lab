window.__ModuleLoader__.load({
  id: '@local/project-workbench',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    function api(path) {
      const relative = String(path).replace(/^\/+/, '')
      const url = new URL(relative, document.baseURI)
      return url.pathname + url.search
    }

    function buttonStyle(strong, disabled = false) {
      return {
        border: `1px solid ${strong ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-border-l2)'}`,
        borderRadius: 6,
        padding: '2px 8px',
        fontSize: 12,
        lineHeight: '20px',
        color: strong ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-primary)',
        background: 'transparent',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        whiteSpace: 'nowrap',
      }
    }

    const rootStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      width: '100%',
      padding: '4px 12px 6px',
      boxSizing: 'border-box',
      fontSize: 12,
      color: 'var(--dsw-alias-label-secondary)',
      borderTop: '1px solid var(--dsw-alias-border-l1)',
    }

    const titleStyle = { fontWeight: 600, color: 'var(--dsw-alias-label-primary)' }
    const rowStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }
    const errorColor = 'var(--dsw-alias-state-error-primary)'

    const VERDICT_LABEL = {
      PASS: '通过',
      PASS_WITH_FINDINGS: '通过（有待处理问题）',
      FAIL: '不通过',
    }

    function verdictLabel(value) {
      return value ? (VERDICT_LABEL[value] || String(value)) : '未判定'
    }

    function Workbench({ sessionId }) {
      const [data, setData] = useState(undefined)
      const [loadError, setLoadError] = useState(false)
      const [tick, setTick] = useState(0)
      const [open, setOpen] = useState(false)
      const [reply, setReply] = useState('')
      const [busy, setBusy] = useState(false)
      const [note, setNote] = useState('')
      const replyRef = useRef(null)

      const reload = useCallback(() => setTick((n) => n + 1), [])

      useEffect(() => {
        let cancelled = false
        if (!sessionId) return undefined
        fetch(api(`/project-workbench/state?sessionId=${encodeURIComponent(sessionId)}`))
          .then((response) => response.json())
          .then((value) => {
            if (cancelled) return
            setData(value)
            setLoadError(false)
          })
          .catch(() => {
            if (!cancelled) setLoadError(true)
          })
        return () => {
          cancelled = true
        }
      }, [sessionId, tick])

      useEffect(() => {
        const timer = setInterval(reload, 15000)
        return () => clearInterval(timer)
      }, [reload])

      useEffect(() => {
        if (open) replyRef.current?.focus()
      }, [open])

      const copyText = async (text, successNote) => {
        try {
          await navigator.clipboard.writeText(text)
          setNote(successNote)
        } catch (error) {
          setNote(`复制失败：${error instanceof Error ? error.message : String(error)}`)
        }
      }

      if (data === undefined) {
        return h(
          'div',
          { style: rootStyle },
          h(
            'div',
            { style: rowStyle },
            h('span', { style: titleStyle }, '项目交接台'),
            h('span', null, loadError ? '无法读取状态' : '加载中…'),
            loadError
              ? h('button', { type: 'button', style: buttonStyle(false), onClick: reload }, '重试')
              : null,
          ),
        )
      }

      // Other workspaces without a registered project stay uncluttered.
      if (data && data.ok === false) {
        if (data.reason === 'no-project' || data.reason === 'no-session') return null
        return h(
          'div',
          { style: rootStyle },
          h(
            'div',
            { style: rowStyle },
            h('span', { style: titleStyle }, '项目交接台'),
            h('span', { style: { color: errorColor } }, data.error || '状态读取失败'),
            h('button', { type: 'button', style: buttonStyle(false), onClick: reload }, '重试'),
          ),
        )
      }

      const latest = data.latest
      const publication = latest?.publication || null
      const verified = publication?.verified === true
      const pageUrl = verified ? (publication.stable_url || latest?.stable_url || null) : null
      const review = latest?.review || null
      const message = latest?.message || ''

      const statusText = latest
        ? verified
          ? `已发布 · ${latest.round}`
          : publication
            ? `已发布 · 待验证 · ${latest.round}`
            : `已生成 · 待发布 · ${latest.round}`
        : '尚无交接'

      const promptForNext = latest
        ? verified
          ? message
          : `请发布 ${data.project.name} 的 ${latest.round} 交接：调用 workbench_handoff_publish，并确认上传后的校验结果。`
        : `请为 ${data.project.name} 生成本轮 Project Workbench 交接：确认本轮固定 commit 和文件范围，调用 workbench_handoff_build，然后调用 workbench_handoff_publish。`

      const submit = async () => {
        if (!reply.trim() || busy) return
        setBusy(true)
        setNote('')
        try {
          const response = await fetch(api('/project-workbench/receive'), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, text: reply, round: latest?.round, reviewed_commit: latest?.commit }),
          })
          const result = await response.json()
          if (!response.ok || !result.ok) throw new Error(result.error || `HTTP ${response.status}`)
          setNote(`已保存审查：${verdictLabel(result.verdict)} · ${result.findings?.length ?? 0} 个问题`)
          setReply('')
          setOpen(false)
          reload()
        } catch (error) {
          setNote(`保存失败：${error instanceof Error ? error.message : String(error)}`)
        } finally {
          setBusy(false)
        }
      }

      return h(
        'div',
        { style: rootStyle },
        h(
          'div',
          { style: rowStyle },
          h('span', { style: titleStyle }, '项目交接台'),
          h('span', null, `${data.project.name} · ${data.project.repo}`),
          h('span', null, statusText),
          review
            ? h('span', null, `已收：${verdictLabel(review.verdict)} · ${review.findings ?? 0} 个问题`)
            : null,
          !latest
            ? h(
                'button',
                {
                  type: 'button',
                  style: buttonStyle(true),
                  onClick: () => copyText(promptForNext, '已复制开始交接的指令，粘贴到输入框发送即可'),
                },
                '开始交接',
              )
            : null,
          latest && !verified
            ? h(
                'button',
                {
                  type: 'button',
                  style: buttonStyle(true),
                  onClick: () => copyText(promptForNext, '已复制发布/刷新验证的指令，粘贴到输入框发送即可'),
                },
                '发布交接',
              )
            : null,
          verified
            ? h(
                'button',
                { type: 'button', style: buttonStyle(true), onClick: () => copyText(message, '已复制给 ChatGPT 的消息'), title: message },
                '复制给 ChatGPT',
              )
            : null,
          pageUrl
            ? h(
                'a',
                {
                  href: pageUrl,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  style: { ...buttonStyle(false), textDecoration: 'none' },
                },
                '打开交接页',
              )
            : null,
          latest
            ? h(
                'button',
                {
                  type: 'button',
                  style: buttonStyle(false),
                  onClick: () => setOpen((v) => !v),
                  'aria-expanded': open,
                },
                open ? '收起回复' : '收 ChatGPT 回复',
              )
            : null,
          latest?.review
            ? h(
                'button',
                {
                  type: 'button',
                  style: buttonStyle(false),
                  onClick: () =>
                    copyText(
                      `请读取 handoff/rounds/${latest.round}/review.md 和 findings.json，按里面的 findings 处理，然后继续下一轮 Project Workbench 交接。`,
                      '已复制给 DSH 的续接指令，粘贴到输入框发送即可',
                    ),
                },
                '让 DSH 继续',
              )
            : null,
          h('button', { type: 'button', style: buttonStyle(false), onClick: reload }, '刷新'),
          loadError ? h('span', { style: { color: errorColor } }, '暂时无法刷新') : null,
          note ? h('span', { role: 'status' }, note) : null,
        ),
        open
          ? h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4 } },
              h('textarea', {
                ref: replyRef,
                value: reply,
                onChange: (event) => setReply(event.target.value),
                placeholder: '把 ChatGPT 的审查回复整段粘贴到这里',
                'aria-label': '粘贴 ChatGPT 审查回复',
                rows: 5,
                style: {
                  width: '100%',
                  boxSizing: 'border-box',
                  resize: 'vertical',
                  border: '1px solid var(--dsw-alias-border-l2)',
                  borderRadius: 6,
                  padding: 8,
                  background: 'var(--dsw-alias-bg-layer-1)',
                  color: 'var(--dsw-alias-label-primary)',
                  fontFamily: 'inherit',
                  fontSize: 12,
                },
              }),
              h(
                'div',
                { style: { display: 'flex', gap: 8 } },
                h(
                  'button',
                  {
                    type: 'button',
                    style: buttonStyle(true, busy || !reply.trim()),
                    onClick: submit,
                    disabled: busy || !reply.trim(),
                  },
                  busy ? '保存中…' : '保存审查',
                ),
                h('button', { type: 'button', style: buttonStyle(false), onClick: () => setOpen(false) }, '取消'),
              ),
            )
          : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'project-workbench', order: 35 },
            Workbench,
          ),
        )
      },
    }
  },
})
