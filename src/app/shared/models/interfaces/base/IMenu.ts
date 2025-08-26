interface ISubMenu {
	label: string;
	link: string;
	icon: string;
}

export interface IMainMenu {
	label: string;
	link: string | null;
	key: string;
	hasSubMenu: boolean;
	subMenus: ISubMenu[];
}
