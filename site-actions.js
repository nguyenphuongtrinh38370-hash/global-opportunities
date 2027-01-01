// Shared site actions registered as website_* tools.
// Both manual UI controls and the agent runtime execute the exact same underlying Hub methods.

export function createSiteActions(hub) {
  return {
    get_hub_state: {
      effect: "read",
      run: async () => hub.getState()
    },
    search_opportunities: {
      effect: "read",
      run: async (params = {}) => {
        const items = hub.search(params);
        return { count: items.length, opportunities: items };
      }
    },
    add_to_shortlist: {
      effect: "write",
      run: async (params = {}) => {
        return hub.addToShortlist(params.id);
      }
    },
    export_shortlist_ics: {
      effect: "irreversible",
      confirmMessage: () => {
        const state = hub.getState();
        return `即将导出 ${state.shortlist.length} 条收藏机会的截止日期为 .ics 日历文件（包含：${state.shortlist.map((o) => o.title_en).join("、")}）。请确认是否继续？`;
      },
      run: async () => hub.exportShortlistICS()
    }
  };
}
