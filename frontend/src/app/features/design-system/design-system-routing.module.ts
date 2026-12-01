import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { DesignSystemComponent } from "./design-system.component";

const routes: Routes = [
	// {
	// 	path: "layout",
	// 	pathMatch: "full",
	// 	loadComponent: () => import("./text-demo/text-demo.component").then(m => m.TextDemoComponent)
	// },
	{
		path: "",
		component: DesignSystemComponent,
		children: [
			{ path: "", pathMatch: "full", redirectTo: "icons" },
			{
				path: "icons",
				loadComponent: () => import("./icons-demo/icons-demo.component").then(m => m.IconsDemoComponent)
			},
			{
				path: "button",
				loadComponent: () => import("./button-demo/button-demo.component").then(m => m.ButtonDemoComponent)
			},
			{
				path: "button-toggle",
				loadComponent: () =>
					import("./button-toggle-demo/button-toggle-demo.component").then(m => m.ButtonToggleDemoComponent)
			},
			{
				path: "form-controls",
				loadComponent: () =>
					import("./form-controls-demo/form-controls-demo.component").then(m => m.FormControlsDemoComponent)
			},
			{
				path: "chips",
				loadComponent: () => import("./chips-demo/chips-demo.component").then(m => m.ChipsDemoComponent)
			},
			{
				path: "tooltip",
				loadComponent: () => import("./tooltip-demo/tooltip-demo.component").then(m => m.TooltipDemoComponent)
			},
			{
				path: "popover",
				loadComponent: () => import("./popover-demo/popover-demo.component").then(m => m.PopoverDemoComponent)
			},
			{
				path: "loaders",
				loadComponent: () => import("./loaders-demo/loaders-demo.component").then(m => m.LoadersDemoComponent)
			},
			{
				path: "checkbox",
				loadComponent: () => import("./checkboxes-demo/checkboxes-demo.component").then(m => m.CheckboxesDemoComponent)
			},
			{
				path: "snackbar",
				loadComponent: () => import("./snackbar-demo/snackbar-demo.component").then(m => m.SnackbarDemoComponent)
			},
			{
				path: "modal",
				loadComponent: () => import("./modal-demo/modal-demo.component").then(m => m.ModalDemoComponent)
			},
			{
				path: "flag",
				loadComponent: () => import("./flag-demo/flag-demo.component").then(m => m.FlagDemoComponent)
			},
			{
				path: "slide-toggle",
				loadComponent: () =>
					import("./slide-toggle-demo/slide-toggle-demo.component").then(m => m.SlideToggleDemoComponent)
			},
			{
				path: "main-header",
				loadComponent: () =>
					import("./main-header-demo/main-header-demo.component").then(m => m.MainHeaderDemoComponent)
			},
			{
				path: "file-upload",
				loadComponent: () =>
					import("./file-upload-demo/file-upload-demo.component").then(m => m.FileUploadDemoComponent)
			},
			{
				path: "img-view",
				loadComponent: () => import("./img-view-demo/img-view-demo.component").then(m => m.ImgViewDemoComponent)
			},
			{
				path: "pdf-view",
				loadComponent: () => import("./pdf-view-demo/pdf-view-demo.component").then(m => m.PdfViewDemoComponent)
			},
			{
				path: "tabs",
				loadComponent: () => import("./tabs-demo/tabs-demo.component").then(m => m.TabsDemoComponent)
			},
			{
				path: "cards",
				loadComponent: () => import("./cards-demo/cards-demo.component").then(m => m.CardsDemoComponent)
			},
			{
				path: "accordion",
				loadComponent: () => import("./accordion-demo/accordion-demo.component").then(m => m.AccordionDemoComponent)
			},
			{
				path: "radio-button",
				loadComponent: () =>
					import("./radio-button-demo/radio-button-demo.component").then(m => m.RadioButtonDemoComponent)
			},
			{
				path: "drawer",
				loadComponent: () => import("./drawer-demo/drawer-demo.component").then(m => m.DrawerDemoComponent)
			},
			{
				path: "text",
				loadComponent: () => import("./text-demo/text-demo.component").then(m => m.TextDemoComponent)
			},
			{
				path: "barcode",
				loadComponent: () => import("./barcode-demo/barcode-demo.component").then(m => m.BarcodeDemoComponent)
			},
			{
				path: "text-editor",
				loadComponent: () =>
					import("./text-editor-demo/text-editor-demo.component").then(m => m.TextEditorDemoComponent)
			},
			{
				path: "filters-combo",
				loadComponent: () =>
					import("./filters-combo-demo/filters-combo-demo.component").then(m => m.FiltersComboDemoComponent)
			},
			{
				path: "timer",
				loadComponent: () => import("./timer-demo/timer-demo.component").then(m => m.TimerDemoComponent)
			},
			{
				path: "event-scheduler",
				loadComponent: () =>
					import("./event-scheduler/event-scheduler.component").then(m => m.EventSchedulerDemoComponent)
			},
			{
				path: "post-anesthetic",
				loadComponent: () =>
					import("./post-anesthetic-demo/post-anesthetic-demo.component").then(m => m.PostAnestheticDemoComponent)
			},
			{
				path: "side-bar",
				loadComponent: () => import("./sidebar-demo/sidebar-demo.component").then(m => m.SidebarDemoComponent)
			},
			{
				path: "line-chart",
				loadComponent: () => import("./line-chart-demo/line-chart-demo.component").then(m => m.LineChartDemoComponent)
			},
			{ path: "**", redirectTo: "button" }
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DesignSystemRoutingModule {}
