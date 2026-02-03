require "language/node"

class ProjectPicker < Formula
  desc "Open any project in Claude Code from an interactive list"
  homepage "https://github.com/your-username/project-picker"
  url "https://github.com/your-username/project-picker/archive/refs/tags/v1.0.0.tar.gz"
  sha256 "REPLACE_WITH_TARBALL_SHA256"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *Language::Node.std_npm_install_args(libexec)
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    system "#{bin}/project-picker", "--config"
  end
end
