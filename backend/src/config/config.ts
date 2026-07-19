export default () => ({
    jwt:{
        secret: process.env.JWT_SECRET,
        refreshSecret: process.env.JWT_REFRESH_SECRET,
    },
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
})