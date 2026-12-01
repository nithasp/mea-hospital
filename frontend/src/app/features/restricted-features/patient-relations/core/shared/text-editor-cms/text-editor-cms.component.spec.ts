import { ComponentFixture, TestBed } from "@angular/core/testing";

import { TextEditorCmsComponent } from "./text-editor-cms.component";

describe("TextEditorCmsComponent", () => {
	let component: TextEditorCmsComponent;
	let fixture: ComponentFixture<TextEditorCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TextEditorCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(TextEditorCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
