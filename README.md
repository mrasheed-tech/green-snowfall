# Snowfall

A light green look for Claude Code sessions in the Claude desktop and mobile apps. Six-armed snowflakes drift down behind the conversation, and snow piles up at the bottom of the window as the conversation fills its context window: a thin strip in a new chat, about halfway up the screen when the context is full.

- The look is always dark, even where the app is set to light.
- The snow's depth updates after each reply, and drops back after the conversation is compacted.
- The terminal and code editors don't draw themes, so nothing changes there.

## Install

At the prompt of a terminal session:

```
/plugin install green-snowfall --marketplace mrasheed-tech/green-snowfall
```

Answer `y` to add the marketplace, then choose a scope. The user scope, which is first, turns the look on in every session you start afterwards.

From a shell:

```
claude plugin install green-snowfall --marketplace mrasheed-tech/green-snowfall
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `mrasheed-tech/green-snowfall`, then Add plugin.
