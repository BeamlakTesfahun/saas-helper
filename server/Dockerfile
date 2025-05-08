# Use official Node.js v18 image
FROM node:18

# Set the working directory inside the container
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose port (optional: change if you use another port)
EXPOSE 8080

# Start the server
CMD ["node", "server.js"]
