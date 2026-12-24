import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'configs.json');

const DEFAULT_ITEM = {
  id: 'dash_default_1',
  name: 'Database Info & Tables',
  type: 'stat_card',
  icon: 'Database',
  color: 'cyan',
  prefix: '',
  suffix: '',
  subtitle: 'Tables in active database',
  dbPath: 'data/userman_active.db',
  sql: "SELECT name FROM sqlite_master WHERE type='table';",
  size: 'third',
  createdAt: new Date().toISOString()
};

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      activeDashboardId: 'dash_default',
      dashboards: [
        {
          id: 'dash_default',
          name: 'Main Overview',
          icon: 'LayoutDashboard',
          items: [DEFAULT_ITEM]
        }
      ]
    };
  }

  // Already in multi-dashboard format
  if (Array.isArray(raw.dashboards) && raw.dashboards.length > 0) {
    return {
      activeDashboardId: raw.activeDashboardId || raw.dashboards[0].id,
      dashboards: raw.dashboards.map(d => ({
        id: d.id || `dash_${Date.now()}`,
        name: d.name || 'Dashboard',
        icon: d.icon || 'LayoutDashboard',
        rowAlign: d.rowAlign || 'start',
        gridGap: d.gridGap || 'normal',
        direction: d.direction || 'auto',
        mobileCols: d.mobileCols || 2,
        items: (d.items || []).map(item => ({
          ...item,
          dbPath: item.dbPath || 'data/userman_active.db'
        }))
      }))
    };
  }

  // Legacy single dashboard array migration
  const legacyItems = Array.isArray(raw.dashboard) ? raw.dashboard : [];
  return {
    activeDashboardId: 'dash_default',
    dashboards: [
      {
        id: 'dash_default',
        name: 'Main Overview',
        icon: 'LayoutDashboard',
        rowAlign: 'start',
        gridGap: 'normal',
        direction: 'auto',
        mobileCols: 2,
        items: legacyItems.length > 0 ? legacyItems : [DEFAULT_ITEM]
      }
    ]
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CONFIG_PATH)) {
    const initialConfig = normalizeConfig(null);
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(initialConfig, null, 2), 'utf-8');
  }
}

export function readConfig() {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return normalizeConfig(JSON.parse(raw));
  } catch (err) {
    return normalizeConfig(null);
  }
}

export function saveConfig(configData) {
  ensureDataDir();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(configData, null, 2), 'utf-8');
}

export function getDashboardsData() {
  return readConfig();
}

export function createDashboardTab(name = 'New Dashboard', icon = 'LayoutDashboard', layoutOpts = {}) {
  const config = readConfig();
  const newDash = {
    id: `dash_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: name.trim(),
    icon: icon || 'LayoutDashboard',
    rowAlign: layoutOpts.rowAlign || 'start',
    gridGap: layoutOpts.gridGap || 'normal',
    direction: layoutOpts.direction || 'auto',
    mobileCols: layoutOpts.mobileCols || 2,
    items: []
  };
  config.dashboards.push(newDash);
  config.activeDashboardId = newDash.id;
  saveConfig(config);
  return { config, newDash };
}

export function renameDashboardTab(dashboardId, name, icon, layoutOpts = {}) {
  const config = readConfig();
  const dash = config.dashboards.find(d => d.id === dashboardId);
  if (dash) {
    if (name) dash.name = name.trim();
    if (icon) dash.icon = icon;
    if (layoutOpts.rowAlign !== undefined) dash.rowAlign = layoutOpts.rowAlign;
    if (layoutOpts.gridGap !== undefined) dash.gridGap = layoutOpts.gridGap;
    if (layoutOpts.direction !== undefined) dash.direction = layoutOpts.direction;
    if (layoutOpts.mobileCols !== undefined) dash.mobileCols = layoutOpts.mobileCols;
    saveConfig(config);
    return { success: true, config };
  }
  return { success: false, error: 'Dashboard not found' };
}

export function deleteDashboardTab(dashboardId) {
  const config = readConfig();
  if (config.dashboards.length <= 1) {
    return { success: false, error: 'Cannot delete the only dashboard.' };
  }
  config.dashboards = config.dashboards.filter(d => d.id !== dashboardId);
  if (config.activeDashboardId === dashboardId) {
    config.activeDashboardId = config.dashboards[0].id;
  }
  saveConfig(config);
  return { success: true, config };
}

export function getDashboardItems(dashboardId) {
  const config = readConfig();
  const targetId = dashboardId || config.activeDashboardId;
  const dash = config.dashboards.find(d => d.id === targetId) || config.dashboards[0];
  return dash ? dash.items : [];
}

export function addDashboardItem(item, dashboardId) {
  const config = readConfig();
  const targetId = dashboardId || config.activeDashboardId;
  const dash = config.dashboards.find(d => d.id === targetId) || config.dashboards[0];

  const newItem = {
    id: `dash_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: item.name || 'Untitled Widget',
    type: item.type || 'stat_card',
    chartType: item.chartType || 'bar',
    icon: item.icon || 'Activity',
    prefix: item.prefix || '',
    suffix: item.suffix || '',
    subtitle: item.subtitle || '',
    xAxisCol: item.xAxisCol || '',
    yAxisCols: Array.isArray(item.yAxisCols) ? item.yAxisCols : [],
    dualAxis: !!item.dualAxis,
    chartMode: item.chartMode || 'grouped',
    size: item.size || (item.type === 'section_divider' ? 'full' : 'half'),
    dbPath: item.dbPath || 'data/userman_active.db',
    sql: item.sql !== undefined ? item.sql : (item.type === 'section_divider' ? '' : 'SELECT 1;'),
    color: item.color || 'cyan',
    fontSize: item.fontSize || 'standard',
    sectionStyle: item.sectionStyle || 'line',
    // Layout & spacing presets
    align: item.align || 'left',
    padding: item.padding || 'normal',
    marginTop: item.marginTop || '',
    marginBottom: item.marginBottom || '',
    chartHeight: item.chartHeight || 'standard',
    mobileSize: item.mobileSize || 'full',
    cardStyle: item.cardStyle || 'default',
    borderRadius: item.borderRadius || 'md',
    showHeader: item.showHeader !== undefined ? !!item.showHeader : true,
    // Chart bar/series color options
    barColorMode: item.barColorMode || 'single',
    chartColor: item.chartColor || 'cyan',
    customColor: item.customColor || '',
    chartPalette: item.chartPalette || 'vibrant',
    createdAt: new Date().toISOString()
  };

  dash.items.push(newItem);
  saveConfig(config);
  return { item: newItem, config };
}

export function updateDashboardItem(id, updatedData, dashboardId) {
  const config = readConfig();
  const targetId = dashboardId || config.activeDashboardId;
  const dash = config.dashboards.find(d => d.id === targetId) || config.dashboards[0];
  if (!dash) return null;

  const idx = dash.items.findIndex(item => item.id === id);
  if (idx === -1) return null;

  dash.items[idx] = {
    ...dash.items[idx],
    name: updatedData.name || dash.items[idx].name,
    type: updatedData.type || dash.items[idx].type,
    chartType: updatedData.chartType || dash.items[idx].chartType,
    icon: updatedData.icon !== undefined ? updatedData.icon : dash.items[idx].icon,
    prefix: updatedData.prefix !== undefined ? updatedData.prefix : dash.items[idx].prefix,
    suffix: updatedData.suffix !== undefined ? updatedData.suffix : dash.items[idx].suffix,
    subtitle: updatedData.subtitle !== undefined ? updatedData.subtitle : dash.items[idx].subtitle,
    xAxisCol: updatedData.xAxisCol !== undefined ? updatedData.xAxisCol : dash.items[idx].xAxisCol,
    yAxisCols: Array.isArray(updatedData.yAxisCols) ? updatedData.yAxisCols : dash.items[idx].yAxisCols,
    dualAxis: updatedData.dualAxis !== undefined ? !!updatedData.dualAxis : dash.items[idx].dualAxis,
    chartMode: updatedData.chartMode || dash.items[idx].chartMode || 'grouped',
    size: updatedData.size || dash.items[idx].size,
    dbPath: updatedData.dbPath !== undefined ? updatedData.dbPath : dash.items[idx].dbPath,
    sql: updatedData.sql !== undefined ? updatedData.sql : dash.items[idx].sql,
    color: updatedData.color || dash.items[idx].color,
    fontSize: updatedData.fontSize || dash.items[idx].fontSize || 'standard',
    sectionStyle: updatedData.sectionStyle || dash.items[idx].sectionStyle || 'line',
    // Layout & spacing presets
    align: updatedData.align !== undefined ? updatedData.align : (dash.items[idx].align || 'left'),
    padding: updatedData.padding !== undefined ? updatedData.padding : (dash.items[idx].padding || 'normal'),
    marginTop: updatedData.marginTop !== undefined ? updatedData.marginTop : (dash.items[idx].marginTop || ''),
    marginBottom: updatedData.marginBottom !== undefined ? updatedData.marginBottom : (dash.items[idx].marginBottom || ''),
    chartHeight: updatedData.chartHeight !== undefined ? updatedData.chartHeight : (dash.items[idx].chartHeight || 'standard'),
    mobileSize: updatedData.mobileSize !== undefined ? updatedData.mobileSize : (dash.items[idx].mobileSize || 'full'),
    cardStyle: updatedData.cardStyle !== undefined ? updatedData.cardStyle : (dash.items[idx].cardStyle || 'default'),
    borderRadius: updatedData.borderRadius !== undefined ? updatedData.borderRadius : (dash.items[idx].borderRadius || 'md'),
    showHeader: updatedData.showHeader !== undefined ? !!updatedData.showHeader : (dash.items[idx].showHeader !== undefined ? dash.items[idx].showHeader : true),
    // Chart bar/series color options
    barColorMode: updatedData.barColorMode !== undefined ? updatedData.barColorMode : (dash.items[idx].barColorMode || 'single'),
    chartColor: updatedData.chartColor !== undefined ? updatedData.chartColor : (dash.items[idx].chartColor || 'cyan'),
    customColor: updatedData.customColor !== undefined ? updatedData.customColor : (dash.items[idx].customColor || ''),
    chartPalette: updatedData.chartPalette !== undefined ? updatedData.chartPalette : (dash.items[idx].chartPalette || 'vibrant'),
    updatedAt: new Date().toISOString()
  };

  saveConfig(config);
  return { item: dash.items[idx], config };
}

export function duplicateDashboardItem(itemId, dashboardId) {
  const config = readConfig();
  const targetId = dashboardId || config.activeDashboardId;
  const dash = config.dashboards.find(d => d.id === targetId) || config.dashboards[0];

  if (!dash) {
    return { success: false, error: 'Dashboard not found.' };
  }

  const itemIdx = dash.items.findIndex(item => item.id === itemId);
  if (itemIdx === -1) {
    return { success: false, error: 'Widget not found.' };
  }

  const original = dash.items[itemIdx];
  const duplicatedItem = {
    ...original,
    id: `dash_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: `${original.name} (Copy)`,
    createdAt: new Date().toISOString()
  };

  // Insert right after original
  dash.items.splice(itemIdx + 1, 0, duplicatedItem);
  saveConfig(config);

  return { success: true, duplicatedItem, config };
}

export function deleteDashboardItem(id, dashboardId) {
  const config = readConfig();
  let found = false;

  for (const dash of config.dashboards) {
    if (!dashboardId || dash.id === dashboardId) {
      const initialLen = dash.items.length;
      dash.items = dash.items.filter(item => item.id !== id);
      if (dash.items.length !== initialLen) {
        found = true;
        break;
      }
    }
  }

  if (found) {
    saveConfig(config);
  }
  return { success: found, config };
}

export function reorderDashboardItems(orderedIds, dashboardId) {
  const config = readConfig();
  const targetId = dashboardId || config.activeDashboardId;
  const dash = config.dashboards.find(d => d.id === targetId) || config.dashboards[0];
  if (!dash || !Array.isArray(orderedIds)) return config;

  const itemMap = new Map(dash.items.map(item => [item.id, item]));
  const reordered = [];

  for (const id of orderedIds) {
    if (itemMap.has(id)) {
      reordered.push(itemMap.get(id));
      itemMap.delete(id);
    }
  }

  for (const remaining of itemMap.values()) {
    reordered.push(remaining);
  }

  dash.items = reordered;
  saveConfig(config);
  return config;
}

export function moveDashboardItem(itemId, fromDashboardId, toDashboardId) {
  const config = readConfig();
  const sourceDash = config.dashboards.find(d => d.id === fromDashboardId);
  const targetDash = config.dashboards.find(d => d.id === toDashboardId);

  if (!sourceDash || !targetDash) {
    return { success: false, error: 'Source or target dashboard not found.' };
  }

  const itemIdx = sourceDash.items.findIndex(item => item.id === itemId);
  if (itemIdx === -1) {
    return { success: false, error: 'Widget not found in source dashboard.' };
  }

  const [item] = sourceDash.items.splice(itemIdx, 1);
  targetDash.items.push(item);
  saveConfig(config);

  return { success: true, config };
}

export function importDashboardsConfig(importedData) {
  const normalized = normalizeConfig(importedData);
  saveConfig(normalized);
  return { success: true, config: normalized };
}

