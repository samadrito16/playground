import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Atom,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  Database,
  GitBranch,
  Layers,
  List,
  Moon,
  Search,
  Server,
  Sun,
  X,
} from 'lucide-react'
import javaData from './java.json'
import postgresData from './postgres.json'
import springBootData from './spring-boot.json'
import sqlData from './sql.json'
import dockerData from './docker.json'
import redisData from './redis.json'
import gitData from './git.json'
import javaTrapsData from './java-traps.json'
import javascriptData from './javascript.json'
import reactData from './react.json'
import jsTrapsData from './js-traps.json'
import pyTrapsData from './py-traps.json'
import gitDisastersData from './git-disasters.json'
import racesData from './races.json'
import sqlTrapsData from './sql-traps.json'
import nodeTrapsData from './node-traps.json'
import reactTrapsData from './react-traps.json'
import aiTrapsPythonData from './ai-traps-python.json'
import aiTrapsTsData from './ai-traps-ts.json'
import tsTrapsData from './ts-traps.json'
import goTrapsData from './go-traps.json'
import pyTraps2Data from './py-traps-2.json'
import pardaApiData from './parda-api.json'
import dabbaApiData from './dabba-api.json'
import dabbaCopilotData from './dabba-copilot.json'
import dabbaAgentData from './dabba-agent.json'
import dabbaExtractData from './dabba-extract.json'
import dabbaMcpData from './dabba-mcp.json'
import shikharGraderData from './shikhar-grader.json'
import chotaGptData from './chota-gpt.json'
import pardaCopilotData from './parda-copilot.json'
import pardaAgentData from './parda-agent.json'
import pardaExtractData from './parda-extract.json'
import pardaMcpData from './parda-mcp.json'
import shikharGraderTsData from './shikhar-grader-ts.json'
import chotaGptTsData from './chota-gpt-ts.json'
import linuxData from './linux.json'
import kubernetesData from './kubernetes.json'
import postgresDrizzleData from './postgres-drizzle.json'
import matplotlibPythonData from './matplotlib-python.json'
import mlPythonData from './ml-python.json'
import pandasPythonData from './pandas-python.json'
import numpyPythonData from './numpy-python.json'
import goData from './go.json'
import rustData from './rust.json'
import cData from './c.json'
import cppData from './cpp.json'
import jsUnboxedData from './js-unboxed.json'
import htmlCssData from './html-css.json'
import typescriptData from './typescript.json'
import nodejsData from './nodejs.json'
import expressData from './express.json'
import pythonData from './python.json'
import fastapiPythonData from './fastapi-python.json'
import langchainPythonData from './langchain-python.json'
import pydanticAiPythonData from './pydantic-ai-python.json'
import openaiAgentsPythonData from './openai-agents-python.json'
import llmPythonData from './llm-python.json'
import llmTsData from './llm-ts.json'
import ragPythonData from './rag-python.json'
import agentsTsData from './agents-ts.json'
import harnessPythonData from './harness-python.json'
import harnessTsData from './harness-ts.json'
import voiceAgentPythonData from './voice-agent-python.json'
import voiceAgentTsData from './voice-agent-ts.json'
import finetunePythonData from './finetune-python.json'
import finetuneTsData from './finetune-ts.json'
import aiGatewayPythonData from './ai-gateway-python.json'
import aiGatewayTsData from './ai-gateway-ts.json'
import claudePythonData from './claude-python.json'
import claudeTsData from './claude-ts.json'
import vercelAiTsData from './vercel-ai-ts.json'
import codingAgentPythonData from './coding-agent-python.json'
import codingAgentTsData from './coding-agent-ts.json'
import aiSecurityPythonData from './ai-security-python.json'
import aiSecurityTsData from './ai-security-ts.json'
import agentsPythonData from './agents-python.json'
import mcpPythonData from './mcp-python.json'
import mcpTsData from './mcp-ts.json'
import evalsPythonData from './evals-python.json'
import evalsTsData from './evals-ts.json'
import memoryPythonData from './memory-python.json'
import memoryTsData from './memory-ts.json'
import ragData from './rag.json'

type Chapter = (typeof javaData.chapters)[number]
type LabKey =
  | 'javascript'
  | 'react'
  | 'js-traps'
  | 'java'
  | 'postgres'
  | 'spring-boot'
  | 'sql'
  | 'docker'
  | 'redis'
  | 'git'
  | 'java-traps'
  | 'py-traps'
  | 'git-disasters'
  | 'races'
  | 'sql-traps'
  | 'node-traps'
  | 'react-traps'
  | 'ai-traps-python'
  | 'ai-traps-ts'
  | 'ts-traps'
  | 'go-traps'
  | 'py-traps-2'
  | 'parda-api'
  | 'dabba-api'
  | 'dabba-copilot'
  | 'dabba-agent'
  | 'dabba-extract'
  | 'dabba-mcp'
  | 'shikhar-grader'
  | 'chota-gpt'
  | 'parda-copilot'
  | 'parda-agent'
  | 'parda-extract'
  | 'parda-mcp'
  | 'shikhar-grader-ts'
  | 'chota-gpt-ts'
  | 'linux'
  | 'kubernetes'
  | 'postgres-drizzle'
  | 'matplotlib-python'
  | 'ml-python'
  | 'pandas-python'
  | 'numpy-python'
  | 'go'
  | 'rust'
  | 'c'
  | 'cpp'
  | 'js-unboxed'
  | 'html-css'
  | 'typescript'
  | 'nodejs'
  | 'express'
  | 'python'
  | 'fastapi-python'
  | 'langchain-python'
  | 'pydantic-ai-python'
  | 'openai-agents-python'
  | 'llm-python'
  | 'llm-ts'
  | 'rag-python'
  | 'agents-ts'
  | 'harness-python'
  | 'harness-ts'
  | 'voice-agent-python'
  | 'voice-agent-ts'
  | 'finetune-python'
  | 'finetune-ts'
  | 'ai-gateway-python'
  | 'ai-gateway-ts'
  | 'claude-python'
  | 'claude-ts'
  | 'vercel-ai-ts'
  | 'coding-agent-python'
  | 'coding-agent-ts'
  | 'ai-security-python'
  | 'ai-security-ts'
  | 'agents-python'
  | 'mcp-python'
  | 'mcp-ts'
  | 'evals-python'
  | 'evals-ts'
  | 'memory-python'
  | 'memory-ts'
  | 'rag'

const labs: Record<
  LabKey,
  {
    data: typeof javaData
    route: string
    meta: string
    heroClass: string
    image: string
    alt: string
  }
> = {
  c: {
    data: cData,
    route: 'c',
    meta: 'C',
    heroClass: 'cHero',
    image: '/c.svg',
    alt: 'C · Campus tool-lending tracker',
  },
  cpp: {
    data: cppData,
    route: 'cpp',
    meta: 'C++',
    heroClass: 'cppHero',
    image: '/cpp.svg',
    alt: 'C++ · Campus event planner',
  },
  java: {
    data: javaData,
    route: 'java',
    meta: 'Java',
    heroClass: 'javaHero',
    image: '/java.webp',
    alt: 'Core Java · Tapri railway counters',
  },
  postgres: {
    data: postgresData,
    route: 'postgres',
    meta: 'PostgreSQL',
    heroClass: 'postgresHero',
    image: '/postgres.webp',
    alt: 'Postgres in depth · LCO database server',
  },
  'spring-boot': {
    data: springBootData,
    route: 'spring-boot',
    meta: 'Spring Boot',
    heroClass: 'springBootHero',
    image: '/spring-boot.webp',
    alt: 'Spring Boot services · Tapri Cloud',
  },
  sql: {
    data: sqlData,
    route: 'sql',
    meta: 'SQL',
    heroClass: 'sqlHero',
    image: '/sql.webp',
    alt: 'SQL from zero · MingleSphereQL',
  },
  docker: {
    data: dockerData,
    route: 'docker',
    meta: 'Docker',
    heroClass: 'dockerHero',
    image: '/docker.webp',
    alt: 'Docker, start to ship · Tapri menu site',
  },
  redis: {
    data: redisData,
    route: 'redis',
    meta: 'Redis',
    heroClass: 'redisHero',
    image: '/redis.webp',
    alt: 'Redis · GullyXI fantasy cricket app',
  },
  git: {
    data: gitData,
    route: 'git',
    meta: 'Git',
    heroClass: 'gitHero',
    image: '/git.webp',
    alt: 'Git without fear · Tapri team',
  },
  'java-traps': {
    data: javaTrapsData,
    route: 'java-traps',
    meta: 'Java',
    heroClass: 'javaTrapsHero',
    image: '/java-traps.webp',
    alt: 'Java traps · Tapri Counter production tickets',
  },
  javascript: {
    data: javascriptData,
    route: 'javascript',
    meta: 'JavaScript',
    heroClass: 'javascriptHero',
    image: '/javascript.webp',
    alt: 'JavaScript, inside out · Tapri chai brand',
  },
  react: {
    data: reactData,
    route: 'react',
    meta: 'React',
    heroClass: 'reactReaderHero',
    image: '/react.webp',
    alt: 'React · Parda cinema and theatre booking',
  },
  'js-traps': {
    data: jsTrapsData,
    route: 'js-traps',
    meta: 'JavaScript',
    heroClass: 'jsTrapsHero',
    image: '/js-traps.webp',
    alt: 'JavaScript traps · Tapri production bug tickets',
  },
  'py-traps': {
    data: pyTrapsData,
    route: 'py-traps',
    meta: 'Python',
    heroClass: 'pyTrapsHero',
    image: '/py-traps.webp',
    alt: 'Python traps · DabbaDrop production tickets',
  },
  'git-disasters': {
    data: gitDisastersData,
    route: 'git-disasters',
    meta: 'Git',
    heroClass: 'gitDisastersHero',
    image: '/git-disasters.webp',
    alt: 'Git disasters · Tapri Git incidents',
  },
  races: {
    data: racesData,
    route: 'races',
    meta: 'JavaScript',
    heroClass: 'racesHero',
    image: '/races.webp',
    alt: 'Concurrency and races · Tapri backend incidents',
  },
  'sql-traps': {
    data: sqlTrapsData,
    route: 'sql-traps',
    meta: 'SQL',
    heroClass: 'sqlTrapsHero',
    image: '/sql-traps.webp',
    alt: 'SQL traps · MingleSphere production tickets',
  },
  'node-traps': {
    data: nodeTrapsData,
    route: 'node-traps',
    meta: 'Node.js',
    heroClass: 'nodeTrapsHero',
    image: '/node-traps.webp',
    alt: 'Node.js traps · Parda backend tickets',
  },
  'react-traps': {
    data: reactTrapsData,
    route: 'react-traps',
    meta: 'React',
    heroClass: 'reactTrapsHero',
    image: '/react-traps.webp',
    alt: 'React traps · Parda frontend tickets',
  },
  'ai-traps-python': {
    data: aiTrapsPythonData,
    route: 'ai-traps-python',
    meta: 'Python',
    heroClass: 'aiTrapsPythonHero',
    image: '/ai-traps-python.webp',
    alt: 'AI engineering traps · Sunwai society tickets',
  },
  'ai-traps-ts': {
    data: aiTrapsTsData,
    route: 'ai-traps-ts',
    meta: 'TypeScript',
    heroClass: 'aiTrapsTsHero',
    image: '/ai-traps-ts.webp',
    alt: 'AI engineering traps (TypeScript) · Sunwai society tickets',
  },
  'ts-traps': {
    data: tsTrapsData,
    route: 'ts-traps',
    meta: 'TypeScript',
    heroClass: 'tsTrapsHero',
    image: '/ts-traps.webp',
    alt: 'TypeScript traps · Tapri typed tickets',
  },
  'go-traps': {
    data: goTrapsData,
    route: 'go-traps',
    meta: 'Go',
    heroClass: 'goTrapsHero',
    image: '/go-traps.webp',
    alt: 'Go traps · BijliGo production tickets',
  },
  'py-traps-2': {
    data: pyTraps2Data,
    route: 'py-traps-2',
    meta: 'Python',
    heroClass: 'pyTraps2Hero',
    image: '/py-traps-2.webp',
    alt: 'Python traps 2 · DabbaDrop monsoon tickets',
  },
  'parda-api': {
    data: pardaApiData,
    route: 'parda-api',
    meta: 'TypeScript',
    heroClass: 'pardaApiHero',
    image: '/parda-api.webp',
    alt: 'Booking backend project · Parda booking API',
  },
  'dabba-api': {
    data: dabbaApiData,
    route: 'dabba-api',
    meta: 'Python',
    heroClass: 'dabbaApiHero',
    image: '/dabba-api.webp',
    alt: 'Ordering backend project · DabbaDrop ordering API',
  },
  'dabba-copilot': {
    data: dabbaCopilotData,
    route: 'dabba-copilot',
    meta: 'Python',
    heroClass: 'dabbaCopilotHero',
    image: '/dabba-copilot.webp',
    alt: 'AI support copilot project · DabbaDrop help desk',
  },
  'dabba-agent': {
    data: dabbaAgentData,
    route: 'dabba-agent',
    meta: 'Python',
    heroClass: 'dabbaAgentHero',
    image: '/dabba-agent.webp',
    alt: 'AI ordering agent project · DabbaDrop chat ordering',
  },
  'dabba-extract': {
    data: dabbaExtractData,
    route: 'dabba-extract',
    meta: 'Python',
    heroClass: 'dabbaExtractHero',
    image: '/dabba-extract.webp',
    alt: 'AI invoice reader project · DabbaDrop supplier invoices',
  },
  'dabba-mcp': {
    data: dabbaMcpData,
    route: 'dabba-mcp',
    meta: 'Python',
    heroClass: 'dabbaMcpHero',
    image: '/dabba-mcp.webp',
    alt: 'MCP server project · DabbaDrop AI assistants',
  },
  'shikhar-grader': {
    data: shikharGraderData,
    route: 'shikhar-grader',
    meta: 'Python',
    heroClass: 'shikharGraderHero',
    image: '/shikhar-grader.webp',
    alt: 'AI answer grader project · Shikhar Classes',
  },
  'chota-gpt': {
    data: chotaGptData,
    route: 'chota-gpt',
    meta: 'Python',
    heroClass: 'chotaGptHero',
    image: '/chota-gpt.webp',
    alt: 'Build your own GPT project · ChotaGPT',
  },
  'parda-copilot': {
    data: pardaCopilotData,
    route: 'parda-copilot',
    meta: 'TypeScript',
    heroClass: 'pardaCopilotHero',
    image: '/parda-copilot.webp',
    alt: 'AI support copilot project (TypeScript) · Parda help desk',
  },
  'parda-agent': {
    data: pardaAgentData,
    route: 'parda-agent',
    meta: 'TypeScript',
    heroClass: 'pardaAgentHero',
    image: '/parda-agent.webp',
    alt: 'AI booking agent project (TypeScript) · Parda chat booking',
  },
  'parda-extract': {
    data: pardaExtractData,
    route: 'parda-extract',
    meta: 'TypeScript',
    heroClass: 'pardaExtractHero',
    image: '/parda-extract.webp',
    alt: 'AI invoice reader project (TypeScript) · Parda vendor invoices',
  },
  'parda-mcp': {
    data: pardaMcpData,
    route: 'parda-mcp',
    meta: 'TypeScript',
    heroClass: 'pardaMcpHero',
    image: '/parda-mcp.webp',
    alt: 'MCP server project (TypeScript) · Parda AI assistants',
  },
  'shikhar-grader-ts': {
    data: shikharGraderTsData,
    route: 'shikhar-grader-ts',
    meta: 'TypeScript',
    heroClass: 'shikharGraderTsHero',
    image: '/shikhar-grader-ts.webp',
    alt: 'AI answer grader project (TypeScript) · Shikhar Classes',
  },
  'chota-gpt-ts': {
    data: chotaGptTsData,
    route: 'chota-gpt-ts',
    meta: 'TypeScript',
    heroClass: 'chotaGptTsHero',
    image: '/chota-gpt-ts.webp',
    alt: 'Build your own GPT project (TypeScript) · ChotaGPT for Parda',
  },
  linux: {
    data: linuxData,
    route: 'linux',
    meta: 'Linux',
    heroClass: 'linuxHero',
    image: '/linux.webp',
    alt: 'Linux on call · Tapri Linux server',
  },
  kubernetes: {
    data: kubernetesData,
    route: 'kubernetes',
    meta: 'Kubernetes',
    heroClass: 'kubernetesHero',
    image: '/kubernetes.webp',
    alt: 'Kubernetes · Jhatpat grocery delivery cluster',
  },
  'postgres-drizzle': {
    data: postgresDrizzleData,
    route: 'postgres-drizzle',
    meta: 'PostgreSQL',
    heroClass: 'postgresDrizzleHero',
    image: '/postgres-drizzle.webp',
    alt: 'Postgres with Drizzle · MingleSphereQL backend',
  },
  'matplotlib-python': {
    data: matplotlibPythonData,
    route: 'matplotlib-python',
    meta: 'Matplotlib',
    heroClass: 'matplotlibHero',
    image: '/matplotlib-python.webp',
    alt: 'Matplotlib · SaafHawa air-quality charts',
  },
  'ml-python': {
    data: mlPythonData,
    route: 'ml-python',
    meta: 'Python',
    heroClass: 'mlHero',
    image: '/ml-python.webp',
    alt: 'Machine Learning · Dobara used-bike lender',
  },
  'pandas-python': {
    data: pandasPythonData,
    route: 'pandas-python',
    meta: 'pandas',
    heroClass: 'pandasHero',
    image: '/pandas-python.webp',
    alt: 'pandas · Kargha handloom sales',
  },
  'numpy-python': {
    data: numpyPythonData,
    route: 'numpy-python',
    meta: 'NumPy',
    heroClass: 'numpyHero',
    image: '/numpy-python.webp',
    alt: 'NumPy · DhoopGrid solar plant data',
  },
  go: {
    data: goData,
    route: 'go',
    meta: 'Go',
    heroClass: 'goHero',
    image: '/go.webp',
    alt: 'Go · BijliGo EV charging backend',
  },
  rust: {
    data: rustData,
    route: 'rust',
    meta: 'Rust',
    heroClass: 'rustHero',
    image: '/rust.webp',
    alt: 'Rust · DoodhSetu milk collection boxes',
  },
  'js-unboxed': {
    data: jsUnboxedData,
    route: 'js-unboxed',
    meta: 'JavaScript',
    heroClass: 'jsUnboxedHero',
    image: '/js-unboxed.webp',
    alt: 'JS Unboxed · 15 tools rebuilt from scratch',
  },
  'html-css': {
    data: htmlCssData,
    route: 'html-css',
    meta: 'HTML and CSS',
    heroClass: 'htmlCssHero',
    image: '/html-css.webp',
    alt: 'HTML and CSS · Parda first website',
  },
  typescript: {
    data: typescriptData,
    route: 'typescript',
    meta: 'TypeScript',
    heroClass: 'typescriptHero',
    image: '/typescript.webp',
    alt: 'TypeScript for real code · Tapri codebase',
  },
  nodejs: {
    data: nodejsData,
    route: 'nodejs',
    meta: 'Node.js',
    heroClass: 'nodejsHero',
    image: '/nodejs.webp',
    alt: 'How Node really works · Tapri order server',
  },
  express: {
    data: expressData,
    route: 'express',
    meta: 'Express',
    heroClass: 'expressHero',
    image: '/express.webp',
    alt: 'APIs with Express · Tapri menu API',
  },
  python: {
    data: pythonData,
    route: 'python',
    meta: 'Python',
    heroClass: 'pythonHero',
    image: '/python.webp',
    alt: 'Python, properly · DabbaDrop tiffin startup',
  },
  'fastapi-python': {
    data: fastapiPythonData,
    route: 'fastapi-python',
    meta: 'FastAPI',
    heroClass: 'fastapiHero',
    image: '/fastapi-python.webp',
    alt: 'APIs with FastAPI · DakiyaGo courier startup',
  },
  'langchain-python': {
    data: langchainPythonData,
    route: 'langchain-python',
    meta: 'Python',
    heroClass: 'langchainPythonHero',
    image: '/langchain-python.webp',
    alt: 'LangChain and LangGraph · RoomRaja WhatsApp assistant',
  },
  'pydantic-ai-python': {
    data: pydanticAiPythonData,
    route: 'pydantic-ai-python',
    meta: 'Python',
    heroClass: 'pydanticAiHero',
    image: '/pydantic-ai-python.webp',
    alt: 'Pydantic AI · KhetBazaar farmer assistant',
  },
  'openai-agents-python': {
    data: openaiAgentsPythonData,
    route: 'openai-agents-python',
    meta: 'Python',
    heroClass: 'openaiAgentsHero',
    image: '/openai-agents-python.webp',
    alt: 'OpenAI Agents SDK · Shikhar Classes helpdesk assistant',
  },
  'llm-python': {
    data: llmPythonData,
    route: 'llm-python',
    meta: 'Python',
    heroClass: 'llmPythonHero',
    image: '/llm-python.webp',
    alt: 'Building with LLMs · SafarLine AI assistant in Python',
  },
  'llm-ts': {
    data: llmTsData,
    route: 'llm-ts',
    meta: 'TypeScript',
    heroClass: 'llmTsHero',
    image: '/llm-ts.webp',
    alt: 'Building with LLMs (TypeScript) · SafarLine AI assistant',
  },
  'rag-python': {
    data: ragPythonData,
    route: 'rag-python',
    meta: 'Python',
    heroClass: 'ragPythonHero',
    image: '/rag-python.webp',
    alt: 'RAG in Python · Paisa Setu help centre',
  },
  'agents-ts': {
    data: agentsTsData,
    route: 'agents-ts',
    meta: 'TypeScript',
    heroClass: 'agentsTsHero',
    image: '/agents-ts.webp',
    alt: 'Agents from scratch (TypeScript) · GharFix assistant',
  },
  'harness-python': {
    data: harnessPythonData,
    route: 'harness-python',
    meta: 'Python',
    heroClass: 'harnessPythonHero',
    image: '/harness-python.webp',
    alt: 'Harness engineering · Hisaab coding-agent harness in Python',
  },
  'harness-ts': {
    data: harnessTsData,
    route: 'harness-ts',
    meta: 'TypeScript',
    heroClass: 'harnessTsHero',
    image: '/harness-ts.webp',
    alt: 'Harness engineering (TypeScript) · Hisaab coding-agent harness',
  },
  'voice-agent-python': {
    data: voiceAgentPythonData,
    route: 'voice-agent-python',
    meta: 'Python',
    heroClass: 'voiceAgentPythonHero',
    image: '/voice-agent-python.webp',
    alt: 'Build a voice agent · Kickstart phone agent in Python',
  },
  'voice-agent-ts': {
    data: voiceAgentTsData,
    route: 'voice-agent-ts',
    meta: 'TypeScript',
    heroClass: 'voiceAgentTsHero',
    image: '/voice-agent-ts.webp',
    alt: 'Build a voice agent (TypeScript) · Kickstart phone agent',
  },
  'finetune-python': {
    data: finetunePythonData,
    route: 'finetune-python',
    meta: 'Python',
    heroClass: 'finetunePythonHero',
    image: '/finetune-python.webp',
    alt: 'Fine-tuning basics · Chulha message tagger',
  },
  'finetune-ts': {
    data: finetuneTsData,
    route: 'finetune-ts',
    meta: 'TypeScript',
    heroClass: 'finetuneTsHero',
    image: '/finetune-ts.webp',
    alt: 'Fine-tuning basics (TypeScript) · Chulha message tagger',
  },
  'ai-gateway-python': {
    data: aiGatewayPythonData,
    route: 'ai-gateway-python',
    meta: 'Python',
    heroClass: 'aiGatewayPythonHero',
    image: '/ai-gateway-python.webp',
    alt: 'Build an AI gateway · Jawab support desk in Python',
  },
  'ai-gateway-ts': {
    data: aiGatewayTsData,
    route: 'ai-gateway-ts',
    meta: 'TypeScript',
    heroClass: 'aiGatewayTsHero',
    image: '/ai-gateway-ts.webp',
    alt: 'Build an AI gateway (TypeScript) · Jawab support desk',
  },
  'claude-python': {
    data: claudePythonData,
    route: 'claude-python',
    meta: 'Python',
    heroClass: 'claudePythonHero',
    image: '/claude-python.webp',
    alt: 'Claude and the Anthropic SDK · Parchi claims assistant in Python',
  },
  'claude-ts': {
    data: claudeTsData,
    route: 'claude-ts',
    meta: 'TypeScript',
    heroClass: 'claudeTsHero',
    image: '/claude-ts.webp',
    alt: 'Claude and the Anthropic SDK (TypeScript) · Parchi claims assistant',
  },
  'vercel-ai-ts': {
    data: vercelAiTsData,
    route: 'vercel-ai-ts',
    meta: 'TypeScript',
    heroClass: 'vercelAiTsHero',
    image: '/vercel-ai-ts.webp',
    alt: 'The Vercel AI SDK · HariBhari plant helper',
  },
  'coding-agent-python': {
    data: codingAgentPythonData,
    route: 'coding-agent-python',
    meta: 'Python',
    heroClass: 'codingAgentPythonHero',
    image: '/coding-agent-python.webp',
    alt: 'Build your own coding agent · MeterDown Kaarigar in Python',
  },
  'coding-agent-ts': {
    data: codingAgentTsData,
    route: 'coding-agent-ts',
    meta: 'TypeScript',
    heroClass: 'codingAgentTsHero',
    image: '/coding-agent-ts.webp',
    alt: 'Build your own coding agent (TypeScript) · MeterDown Kaarigar',
  },
  'ai-security-python': {
    data: aiSecurityPythonData,
    route: 'ai-security-python',
    meta: 'Python',
    heroClass: 'aiSecurityPythonHero',
    image: '/ai-security-python.webp',
    alt: 'AI security: attack and defend · Chillar support agent in Python',
  },
  'ai-security-ts': {
    data: aiSecurityTsData,
    route: 'ai-security-ts',
    meta: 'TypeScript',
    heroClass: 'aiSecurityTsHero',
    image: '/ai-security-ts.webp',
    alt: 'AI security: attack and defend (TypeScript) · Chillar support agent',
  },
  'agents-python': {
    data: agentsPythonData,
    route: 'agents-python',
    meta: 'Python',
    heroClass: 'agentsPythonHero',
    image: '/agents-python.webp',
    alt: 'Agents from scratch · GharFix booking agent in Python',
  },
  'mcp-python': {
    data: mcpPythonData,
    route: 'mcp-python',
    meta: 'Python',
    heroClass: 'mcpPythonHero',
    image: '/mcp-python.webp',
    alt: 'MCP servers and clients · Bazaar Bhai kirana stores',
  },
  'mcp-ts': {
    data: mcpTsData,
    route: 'mcp-ts',
    meta: 'TypeScript',
    heroClass: 'mcpTsHero',
    image: '/mcp-ts.webp',
    alt: 'MCP servers and clients in TypeScript · Bazaar Bhai kirana stores',
  },
  'evals-python': {
    data: evalsPythonData,
    route: 'evals-python',
    meta: 'Python',
    heroClass: 'evalsPythonHero',
    image: '/evals-python.webp',
    alt: 'Evals that catch regressions · YatraDesk travel agency in Python',
  },
  'evals-ts': {
    data: evalsTsData,
    route: 'evals-ts',
    meta: 'TypeScript',
    heroClass: 'evalsTsHero',
    image: '/evals-ts.webp',
    alt: 'Evals that catch regressions in TypeScript · YatraDesk travel agency',
  },
  'memory-python': {
    data: memoryPythonData,
    route: 'memory-python',
    meta: 'Python',
    heroClass: 'memoryPythonHero',
    image: '/memory-python.webp',
    alt: 'Memory and multi-agent systems · Baraat Bliss wedding planner in Python',
  },
  'memory-ts': {
    data: memoryTsData,
    route: 'memory-ts',
    meta: 'TypeScript',
    heroClass: 'memoryTsHero',
    image: '/memory-ts.webp',
    alt: 'Memory and multi-agent systems in TypeScript · Baraat Bliss wedding planner',
  },
  'rag': {
    data: ragData,
    route: 'rag',
    meta: 'TypeScript',
    heroClass: 'ragHero',
    image: '/rag.webp',
    alt: 'RAG: search that answers · Paisa Setu help centre',
  }
}

const labGroups: { name: string; labs: LabKey[] }[] = [
  {
    name: 'Projects',
    labs: [
      'parda-api',
      'dabba-api',
      'dabba-copilot',
      'parda-copilot',
      'dabba-agent',
      'parda-agent',
      'dabba-extract',
      'parda-extract',
      'dabba-mcp',
      'parda-mcp',
      'shikhar-grader',
      'shikhar-grader-ts',
      'chota-gpt',
      'chota-gpt-ts',
    ],
  },
  {
    name: 'Interview bug cases',
    labs: [
      'java-traps',
      'js-traps',
      'ts-traps',
      'py-traps',
      'py-traps-2',
      'go-traps',
      'node-traps',
      'react-traps',
      'sql-traps',
      'git-disasters',
      'races',
      'ai-traps-python',
      'ai-traps-ts',
    ],
  },
  {
    name: 'AI engineering',
    labs: [
      'llm-python',
      'llm-ts',
      'langchain-python',
      'pydantic-ai-python',
      'openai-agents-python',
      'agents-ts',
      'agents-python',
      'claude-python',
      'claude-ts',
      'vercel-ai-ts',
      'ai-gateway-python',
      'ai-gateway-ts',
      'rag-python',
      'rag',
      'mcp-python',
      'mcp-ts',
      'harness-python',
      'harness-ts',
      'coding-agent-python',
      'coding-agent-ts',
      'voice-agent-python',
      'voice-agent-ts',
      'finetune-python',
      'finetune-ts',
      'evals-python',
      'evals-ts',
      'memory-python',
      'memory-ts',
      'ai-security-python',
      'ai-security-ts',
    ],
  },
  { name: 'Python', labs: ['python', 'fastapi-python'] },
  {
    name: 'JavaScript and TypeScript',
    labs: ['javascript', 'typescript', 'html-css', 'react', 'nodejs', 'express', 'js-unboxed'],
  },
  { name: 'Java', labs: ['java', 'spring-boot'] },
  { name: 'Go', labs: ['go'] },
  { name: 'Rust', labs: ['rust'] },
  { name: 'C and C++', labs: ['c', 'cpp'] },
  { name: 'Data science', labs: ['numpy-python', 'pandas-python', 'matplotlib-python', 'ml-python'] },
  { name: 'Databases', labs: ['sql', 'postgres', 'postgres-drizzle', 'redis'] },
  { name: 'DevOps and tools', labs: ['linux', 'docker', 'git', 'kubernetes'] },
]

const pad = (i: number) => String(i).padStart(2, '0')

function parseHash(hash: string): { key: LabKey; slug: string | null } {
  const [, rawLab, slug] = hash.split('/')
  const aliases: Record<string, LabKey> = {
    'master-postgres': 'postgres',
    springboot: 'spring-boot',
  }
  const key: LabKey =
    aliases[rawLab] ?? (rawLab && rawLab in labs ? (rawLab as LabKey) : 'javascript')
  return { key, slug: slug || null }
}

function getParts(data: typeof javaData) {
  return data.parts.map((part) => ({
    ...part,
    chapters: part.chapters
      .map((slug) => data.chapters.find((chapter) => chapter.slug === slug))
      .filter((chapter): chapter is Chapter => Boolean(chapter)),
  }))
}

function chapterFromSlug(data: typeof javaData, slug: string | null): Chapter | null {
  if (!slug) return null
  return data.chapters.find((c) => c.slug === slug || String(c.number) === slug) ?? null
}

function readLight() {
  try {
    return localStorage.getItem('tapri.js.v1.theme') === 'light'
  } catch {
    return false
  }
}

export default function LabReader() {
  const [hash, setHash] = useState(() => location.hash)
  const [search, setSearch] = useState(false)
  const [light, setLight] = useState(readLight)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const groupbarRef = useRef<HTMLDivElement>(null)
  const { key, slug } = parseHash(hash)
  const lab = labs[key]
  const data = lab.data
  const chapter = chapterFromSlug(data, slug)

  useEffect(() => {
    const change = () => {
      setHash(location.hash)
      setSearch(false)
      setOpenGroup(null)
      window.scrollTo(0, 0)
    }
    const find = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', find)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', find)
    }
  }, [])

  useEffect(() => {
    document.title = (chapter ? chapter.title + ' · ' : '') + data.title + ' · Playground'
  }, [chapter, data.title])

  useEffect(() => {
    if (!openGroup) return
    const outside = (e: PointerEvent) => {
      if (!groupbarRef.current?.contains(e.target as Node)) setOpenGroup(null)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenGroup(null)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [openGroup])

  function toggleTheme() {
    const next = !light
    setLight(next)
    try {
      localStorage.setItem('tapri.js.v1.theme', next ? 'light' : 'dark')
    } catch {
      // Theme still changes for this page view if storage is unavailable.
    }
  }

  const home = '#/' + lab.route
  const activeGroup = labGroups.find((group) => group.name === openGroup)
  return (
    <div className={'app javaReader' + (light ? ' light' : '')}>
      <header>
        <nav>
          <a className="logo" aria-label="Playground overview" href={home}>
            <span>Playground</span>
          </a>
          {chapter && (
            <button className="subnav" onClick={() => setSearch(true)}>
              <List /> Chapters <ChevronDown />
            </button>
          )}
          <div className="stretch" />
          <button
            className="icon"
            title="Search labs, chapters and tasks (⌘K)"
            aria-label="Search labs, chapters and tasks"
            onClick={() => setSearch(true)}
          >
            <Search />
          </button>
          <button
            className="icon round"
            title="Toggle theme"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </nav>
        <div className="groupbar" ref={groupbarRef}>
          <div className="groupbarRow">
            <div className="groupButtons">
              {labGroups.map((group) => {
                const active = group.labs.includes(key)
                return (
                  <button
                    key={group.name}
                    className={
                      'groupBtn' +
                      (openGroup === group.name ? ' open' : '') +
                      (active && !openGroup ? ' current' : '')
                    }
                    aria-expanded={openGroup === group.name}
                    aria-haspopup="true"
                    onClick={() => setOpenGroup(openGroup === group.name ? null : group.name)}
                  >
                    {group.name}
                  </button>
                )
              })}
            </div>
          </div>
          {activeGroup && (
            <div className="groupPanel">
              <div className="groupLabs">
                {activeGroup.labs.map((labKey) => {
                  const item = labs[labKey]
                  const LabIcon = ReaderIcon(labKey)
                  return (
                    <a
                      key={labKey}
                      className="groupLab"
                      href={'#/' + item.route}
                      onClick={() => setOpenGroup(null)}
                    >
                      <span className="groupLabIcon">
                        <LabIcon />
                      </span>
                      <span className="groupLabText">
                        <strong>{item.data.title}</strong>
                        <small>{item.data.description}</small>
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </header>
      {chapter ? (
        <ChapterView key={key + '-' + chapter.slug} chapter={chapter} data={data} home={home} />
      ) : (
        <ReaderOverview key={key} data={data} labKey={key} lab={lab} />
      )}
      {search && <ReaderFinder close={() => setSearch(false)} />}
    </div>
  )
}

function ReaderIcon(key: LabKey) {
  if (key === 'react' || key === 'react-traps') return Atom
  if (key === 'git' || key === 'git-disasters') return GitBranch
  if (key === 'docker' || key === 'races' || key === 'kubernetes') return Layers
  if (
    key === 'spring-boot' ||
    key === 'node-traps' ||
    key === 'parda-api' ||
    key === 'dabba-api' ||
    key === 'dabba-mcp' ||
    key === 'parda-mcp' ||
    key === 'linux' ||
    key === 'nodejs' ||
    key === 'express' ||
    key === 'fastapi-python'
  )
    return Server
  if (
    key === 'java' ||
    key === 'java-traps' ||
    key === 'javascript' ||
    key === 'js-traps' ||
    key === 'py-traps' ||
    key === 'py-traps-2' ||
    key === 'ai-traps-python' ||
    key === 'ai-traps-ts' ||
    key === 'ts-traps' ||
    key === 'go-traps' ||
    key === 'dabba-copilot' ||
    key === 'dabba-agent' ||
    key === 'dabba-extract' ||
    key === 'shikhar-grader' ||
    key === 'chota-gpt' ||
    key === 'parda-copilot' ||
    key === 'parda-agent' ||
    key === 'parda-extract' ||
    key === 'shikhar-grader-ts' ||
    key === 'chota-gpt-ts' ||
    key === 'matplotlib-python' ||
    key === 'ml-python' ||
    key === 'pandas-python' ||
    key === 'numpy-python' ||
    key === 'go' ||
    key === 'rust' ||
    key === 'c' ||
    key === 'cpp' ||
    key === 'js-unboxed' ||
    key === 'html-css' ||
    key === 'typescript' ||
    key === 'python' ||
    key === 'langchain-python' ||
    key === 'pydantic-ai-python' ||
    key === 'openai-agents-python' ||
    key === 'llm-python' ||
    key === 'llm-ts' ||
    key === 'rag-python' ||
    key === 'agents-ts' ||
    key === 'harness-python' ||
    key === 'harness-ts' ||
    key === 'voice-agent-python' ||
    key === 'voice-agent-ts' ||
    key === 'finetune-python' ||
    key === 'finetune-ts' ||
    key === 'ai-gateway-python' ||
    key === 'ai-gateway-ts' ||
    key === 'claude-python' ||
    key === 'claude-ts' ||
    key === 'vercel-ai-ts' ||
    key === 'coding-agent-python' ||
    key === 'coding-agent-ts' ||
    key === 'ai-security-python' ||
    key === 'ai-security-ts' ||
    key === 'agents-python' ||
    key === 'mcp-python' ||
    key === 'mcp-ts' ||
    key === 'evals-python' ||
    key === 'evals-ts' ||
    key === 'memory-python' ||
    key === 'memory-ts' ||
    key === 'rag'
  )
    return Code2
  return Database
}

function ReaderOverview({
  data,
  labKey,
  lab,
}: {
  data: typeof javaData
  labKey: LabKey
  lab: (typeof labs)[LabKey]
}) {
  const chapters = data.chapters
  const parts = getParts(data)
  const [expanded, setExpanded] = useState(() => new Set<number>())
  const all = expanded.size === parts.length
  const home = '#/' + lab.route
  const LabIcon = ReaderIcon(labKey)
  return (
    <main className="home javaHome">
      <section className={'hero ' + lab.heroClass}>
        <div className="copy">
          <div className="meta">
            <LabIcon /> {lab.meta}
          </div>
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <p className="heroStory">{data.story}</p>
          <div className="actions">
            <a className="primary" href={home + '/' + chapters[0].slug}>
              Start reading <ArrowUpRight />
            </a>
            <button
              className="secondary"
              onClick={() =>
                document.querySelector('#curriculum')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              <List /> View chapters
            </button>
          </div>
          <div className="counts">
            <span>
              <BookOpen />
              {data.chapterCount} chapters
            </span>
            <span>
              <Layers />
              {data.parts.length} parts
            </span>
            <span>
              <Code2 />
              {data.taskCount} tasks
            </span>
          </div>
        </div>
        <div className="visual">
          <img src={lab.image} alt={lab.alt} />
        </div>
      </section>
      <div className="homegrid">
        <section id="curriculum">
          <div className="sectiontop">
            <h2>Every chapter</h2>
            <button
              className="mutedbtn"
              onClick={() => setExpanded(new Set(all ? [] : parts.map((part) => part.number)))}
            >
              {all ? 'Collapse' : 'Expand'} all
            </button>
          </div>
          {parts.map((part) => {
            const open = expanded.has(part.number)
            return (
              <article className="group" key={part.number}>
                <button
                  className="groupTitle"
                  aria-expanded={open}
                  onClick={() => {
                    const next = new Set(expanded)
                    open ? next.delete(part.number) : next.add(part.number)
                    setExpanded(next)
                  }}
                >
                  <span className="num">{pad(part.number)}</span>
                  <strong>
                    Part {part.number}: {part.title}
                  </strong>
                  <small>{part.chapters.length} chapters</small>
                  <ChevronDown className={open ? 'flip' : ''} />
                </button>
                {open &&
                  part.chapters.map((chapter) => (
                    <a
                      key={chapter.slug}
                      className="row javaRow"
                      href={home + '/' + chapter.slug}
                    >
                      <span className="chNum">{pad(chapter.number)}</span>
                      {chapter.title}
                      <span className="javaRowMeta">
                        {chapter.free && <small className="freeTag">Free</small>}
                        <small>{chapter.tasks.length} tasks</small>
                      </span>
                      <ChevronRight />
                    </a>
                  ))}
              </article>
            )
          })}
        </section>
        <aside>
          <div className="card">
            <h3>What you will learn</h3>
            <ul className="learnList">
              {data.teaches.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3>About this lab</h3>
            <p>{data.summary}</p>
          </div>
        </aside>
      </div>
      <footer>
        {data.source ? (
          <>Local practice edition <a href={data.source} target="_blank" rel="noreferrer">
            Original lab <ArrowUpRight />
          </a></>
        ) : 'Original local lab · Read-only'}
      </footer>
    </main>
  )
}

function ChapterView({
  chapter,
  data,
  home,
}: {
  chapter: Chapter
  data: typeof javaData
  home: string
}) {
  const chapters = data.chapters
  const parts = getParts(data)
  const index = chapter.index
  const prev = chapters[index - 1]
  const next = chapters[index + 1]
  const part = parts.find((p) => p.number === chapter.partNumber)
  const siblings = (part?.chapters ?? []).filter((c) => c.slug !== chapter.slug)
  return (
    <main className="javaPage">
      <nav className="crumb" aria-label="Breadcrumb">
        <a href={home}>{data.title}</a>
        <ChevronRight />
        <span>
          Part {chapter.partNumber}: {chapter.partTitle}
        </span>
        <ChevronRight />
        <strong>{chapter.title}</strong>
      </nav>
      <article className="chapterCard">
        <header className="chapterHead">
          <p className="overline">{chapter.eyebrow}</p>
          <h1>{chapter.title}</h1>
          <div className="chapterLead" dangerouslySetInnerHTML={{ __html: chapter.lead }} />
          <div className="chips">
            {chapter.facts.map((fact) => (
              <span key={fact} className={fact === 'Free chapter' ? 'freeChip' : undefined}>
                {fact}
              </span>
            ))}
          </div>
        </header>
        <div className="chapterLayout">
          <div className="chapterBody">
            {chapter.why && (
              <section className="chapterSection">
                <h2>Why you need this</h2>
                <div className="prose" dangerouslySetInnerHTML={{ __html: chapter.why }} />
              </section>
            )}
            {chapter.lesson && (
              <section className="chapterSection">
                <h2>The lesson</h2>
                <div className="prose" dangerouslySetInnerHTML={{ __html: chapter.lesson }} />
              </section>
            )}
            <section className="chapterSection">
              <h2>{chapter.taskHeading || `What you build: ${chapter.tasks.length} tasks`}</h2>
              <ol className="taskCards">
                {chapter.tasks.map((task, i) => (
                  <li className="card taskCard" key={task.label + '-' + i}>
                    <span className="tn">{task.label}</span>
                    <h3>{task.title}</h3>
                    {task.body.map((paragraph, j) => (
                      <p key={j} dangerouslySetInnerHTML={{ __html: paragraph }} />
                    ))}
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <aside className="chapterAside">
            {chapter.learn.length > 0 && (
              <section className="card">
                <h3>What you will learn</h3>
                <ul className="learnList">
                  {chapter.learn.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {siblings.length > 0 && (
              <section className="card moreCard">
                <h3>More in {chapter.partTitle}</h3>
                <div className="moreList">
                  {siblings.map((sibling) => (
                    <a key={sibling.slug} href={home + '/' + sibling.slug}>
                      {sibling.number}. {sibling.title}
                    </a>
                  ))}
                </div>
              </section>
            )}
            {chapter.source ? (
              <section className="card">
                <h3>Source</h3>
                <p>Read-only copy of the public chapter page, including its task descriptions.</p>
                <a className="sourceLink" href={chapter.source} target="_blank" rel="noreferrer">
                  Original chapter <ArrowUpRight />
                </a>
              </section>
            ) : (
              <section className="card">
                <h3>Practice locally</h3>
                <p>This original lesson is read-only. Write and run the exercises on your own computer.</p>
              </section>
            )}
          </aside>
        </div>
        <nav className="pager" aria-label="Chapters">
          {prev ? (
            <a className="secondary" href={home + '/' + prev.slug}>
              <ChevronRight className="prevArrow" /> {prev.number}. {prev.title}
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a className="secondary" href={home + '/' + next.slug}>
              {next.number}. {next.title} <ChevronRight />
            </a>
          )}
        </nav>
      </article>
      <footer>
        {data.source ? (
          <>Local practice edition <a href={data.source} target="_blank" rel="noreferrer">
            Original lab <ArrowUpRight />
          </a></>
        ) : 'Original local lab · Read-only'}
      </footer>
    </main>
  )
}

type SearchEntry = {
  id: string
  kind: 'Lab' | 'Chapter' | 'Task'
  title: string
  context: string
  href: string
  haystack: string
}

let searchCatalog: SearchEntry[] | null = null

const plainText = (html: string) => html.replace(/<[^>]*>/g, ' ')

function getSearchCatalog() {
  if (searchCatalog) return searchCatalog
  const entries: SearchEntry[] = []
  for (const [key, lab] of Object.entries(labs) as [LabKey, (typeof labs)[LabKey]][]) {
    const data = lab.data
    const labHref = '#/' + lab.route
    entries.push({
      id: 'lab-' + key,
      kind: 'Lab',
      title: data.title,
      context: `${lab.meta} · ${data.chapterCount} chapters · ${data.taskCount} tasks`,
      href: labHref,
      haystack: [data.title, lab.meta, lab.route, data.description, data.story, data.summary]
        .join(' ')
        .toLowerCase(),
    })
    for (const chapter of data.chapters) {
      const chapterHref = labHref + '/' + chapter.slug
      entries.push({
        id: 'chapter-' + key + '-' + chapter.slug,
        kind: 'Chapter',
        title: chapter.title,
        context: `${data.title} · Part ${chapter.partNumber}: ${chapter.partTitle}`,
        href: chapterHref,
        haystack: [
          pad(chapter.number),
          chapter.number,
          chapter.title,
          chapter.partTitle,
          chapter.eyebrow,
          chapter.leadText,
          chapter.learn.join(' '),
          plainText(chapter.why ?? ''),
          plainText(chapter.lesson ?? ''),
        ]
          .join(' ')
          .toLowerCase(),
      })
      chapter.tasks.forEach((task, index) => {
        entries.push({
          id: 'task-' + key + '-' + chapter.slug + '-' + index,
          kind: 'Task',
          title: task.title,
          context: `${data.title} · ${chapter.title}`,
          href: chapterHref,
          haystack: [task.label, task.title, ...task.body.map(plainText)].join(' ').toLowerCase(),
        })
      })
    }
  }
  searchCatalog = entries
  return entries
}

function ReaderFinder({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const catalog = useMemo(getSearchCatalog, [])
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const q = query.toLowerCase().trim()
  const tokens = q.split(/\s+/).filter(Boolean)
  const matched = q
    ? catalog.filter((entry) => tokens.every((token) => entry.haystack.includes(token)))
    : catalog.filter((entry) => entry.kind === 'Lab')
  const rank = (entry: SearchEntry) => {
    const title = entry.title.toLowerCase()
    if (!q) return 0
    if (title === q) return 0
    if (title.startsWith(q)) return 1
    if (title.includes(q)) return 2
    if (tokens.every((token) => title.includes(token))) return 3
    return entry.kind === 'Lab' ? 4 : entry.kind === 'Chapter' ? 5 : 6
  }
  const sorted = matched
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => rank(a.entry) - rank(b.entry) || a.index - b.index)
    .map(({ entry }) => entry)
  const rows = sorted.slice(0, 100)
  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="findbar">
        <Search />
        <input
          aria-label="Find a lab, chapter or task"
          autoFocus
          placeholder="Search labs, chapters or tasks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && rows[0]) {
              location.hash = rows[0].href
              close()
            }
          }}
        />
        <button className="icon" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      <div className="results">
        {q && (
          <div className="resultCount">
            {matched.length > rows.length
              ? `Showing first ${rows.length} of ${matched.length} matches`
              : `${matched.length} match${matched.length === 1 ? '' : 'es'}`}
          </div>
        )}
        {rows.map((entry) => (
          <a className="row searchRow" key={entry.id} href={entry.href} onClick={close}>
            <span className="num searchKind">{entry.kind}</span>
            <span className="searchTitle">{entry.title}</span>
            <small>{entry.context}</small>
            <ChevronRight />
          </a>
        ))}
        {!rows.length && <p>No matching labs, chapters or tasks</p>}
      </div>
    </dialog>
  )
}
