export const config = {
  git: {
    deploymentEnabled: {
      develop: false,
    },
  },
  rewrites: [{ source: '/(.*)', destination: '/index.html' }],
};
