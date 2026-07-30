#!/usr/bin/env node
/**
 * Подключает pre-commit хук гейта (.githooks) через core.hooksPath.
 * Вызывается из npm prepare, поэтому обязан быть безвредным там, где
 * репозитория нет: в сборочном контейнере Coolify npm ci выполняется
 * без папки .git, и падение git роняло весь деплой. Молча выходим,
 * если .git отсутствует; ошибку git тоже глотаем — хук нужен только
 * разработчику, установка пакетов важнее.
 */
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// .git бывает и папкой, и файлом (worktree) — existsSync покрывает оба случая
if (existsSync('.git')) {
  try {
    execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' });
  } catch {
    // git отсутствует или сломан — не повод ронять npm ci
  }
}
