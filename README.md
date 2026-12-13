# CommunityMessenger

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.3.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## GitHub Pages deployment

The `Deploy to GitHub Pages` workflow builds the app and deploys it when changes are pushed to `main`, or when run manually from the Actions tab. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The build uses a relative base URL so it works from a project Pages subpath.

The generated site is `dist/CommunityMessenger/browser`. The Webhook URL and users are stored in the visitor's browser; no Webhook credentials are embedded in the published site.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Discord Webhook settings

The app opens directly on the selector screen. Use the settings button to enter a Discord Webhook URL, then send selector values or typed text. Webhook settings are stored in the browser's local storage and restored when the app is opened again. The versioned `AppSettingsStore` also stores Discord user IDs, names, and optional HTTPS icon URLs. Local storage is not encrypted and is available to scripts running on this origin; no credentials are bundled with the GitHub Pages site.

On startup, `WebhookURL` (also `webhookUrl`) and `Users` (also `users`) query parameters override their corresponding saved settings. `Users` must be a URL-encoded JSON array such as `[{"id":"123456789012345678","displayName":"Member","iconUrl":"https://example.com/member.png"}]`. Selecting a user sends a Discord ID mention (`<@123456789012345678>`). Settings can also be imported or exported as JSON from the settings dialog; imported values update the dialog and are saved only after pressing Save. Successfully applied URL parameters are removed from the address bar. A Webhook URL in a query string is still present in the initial page request, so avoid sharing such links or use the settings dialog to enter it directly.

Messages are sent from the browser directly to the entered Webhook URL. Discord Webhooks are send-only; this app does not connect to a Discord Bot or receive channel messages. Browser requests are subject to Discord's CORS and Webhook restrictions.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
